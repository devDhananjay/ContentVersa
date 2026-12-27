#!/usr/bin/env python3
"""Protect ContentVerse and its shared dependencies on the production server."""
import fcntl
import glob
import json
import os
import pwd
import re
import signal
import subprocess
import time
import urllib.error
import urllib.request

HOME = "/home/ec2-user"
CG = "/sys/fs/cgroup"
PRIORITY = CG + "/contentverse-priority"
SECONDARY = CG + "/contentverse-secondary"
STATE_DIR = "/var/lib/contentverse-priority"
STATE_FILE = STATE_DIR + "/state.json"
MB = 1024 * 1024
UID = pwd.getpwnam("ec2-user").pw_uid

# Least important applications are paused first.
GROUPS = [
    ["vidyora-ai-stage-web", "vidyora-ai-stage-worker"],
    ["vidyora-ai-web", "vidyora-ai-worker"],
    ["yogovoyage-package-mail", "yogovoyage"],
    ["vidyora"],
]
SCORES = {
    "vidyora-ai-stage-web": 1000,
    "vidyora-ai-stage-worker": 1000,
    "vidyora-ai-web": 900,
    "vidyora-ai-worker": 900,
    "yogovoyage-package-mail": 800,
    "yogovoyage": 800,
    "vidyora": 700,
}
ENV = {
    "HOME": HOME,
    "PM2_HOME": HOME + "/.pm2",
    "PATH": "/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin",
    "PM2_DISCRETE_MODE": "true",
}


def log(message):
    print(message, flush=True)


def read(path, default=""):
    try:
        with open(path, "r") as f:
            return f.read().strip()
    except (OSError, UnicodeError):
        return default


def write(path, value):
    with open(path, "w") as f:
        f.write(str(value))


def ensure(path, value):
    if os.path.exists(path) and read(path) != str(value):
        write(path, value)


def memory():
    result = {}
    for line in read("/proc/meminfo").splitlines():
        key, _, value = line.partition(":")
        parts = value.split()
        if parts:
            result[key] = int(parts[0]) // 1024
    return result


def pressure():
    for line in read("/proc/pressure/memory").splitlines():
        if line.startswith("full "):
            match = re.search(r"avg10=([0-9.]+)", line)
            if match:
                return float(match.group(1))
    return 0.0


def processes():
    result = {}
    for entry in os.listdir("/proc"):
        if not entry.isdigit():
            continue
        pid = int(entry)
        try:
            stat = read("/proc/%d/stat" % pid)
            if not stat:
                continue
            end = stat.rfind(")")
            fields = stat[end + 2:].split()
            result[pid] = {
                "ppid": int(fields[1]),
                "start": fields[19],
                "comm": stat[stat.find("(") + 1:end],
                "uid": os.stat("/proc/%d" % pid).st_uid,
                "cgroup": read("/proc/%d/cgroup" % pid).split("::")[-1],
            }
        except (OSError, ValueError, IndexError):
            continue
    return result


def pm2_name(pid):
    try:
        with open("/proc/%d/environ" % pid, "rb") as f:
            for item in f.read().split(b"\0"):
                if item.startswith(b"name="):
                    return item[5:].decode("utf8", "replace")
    except OSError:
        pass
    return ""


def daemon_pid(procs):
    try:
        pid = int(read(HOME + "/.pm2/pm2.pid"))
    except ValueError:
        return None
    p = procs.get(pid)
    if p and p["uid"] == UID:
        cmd = read("/proc/%d/cmdline" % pid)
        if "PM2" in cmd and "God Daemon" in cmd:
            return pid
    return None


def classify(procs):
    roles = {}
    daemon = daemon_pid(procs)
    if daemon:
        roles[daemon] = "pm2"

    for path in glob.glob(HOME + "/.pm2/pids/*.pid"):
        match = re.match(r"(.+)-\d+\.pid$", os.path.basename(path))
        if not match:
            continue
        name = match.group(1)
        if name != "next-app" and name not in SCORES:
            continue
        try:
            pid = int(read(path))
        except ValueError:
            continue
        p = procs.get(pid)
        if not p or p["uid"] != UID or pid == daemon:
            continue
        actual = pm2_name(pid)
        try:
            cwd = os.readlink("/proc/%d/cwd" % pid)
        except OSError:
            cwd = ""
        if name == "next-app":
            valid = actual == name or (
                not actual and (cwd == HOME + "/ContentVersa" or cwd.startswith(HOME + "/ContentVersa/"))
            )
        else:
            valid = actual == name
        if valid:
            roles[pid] = name

    # Include children and orphaned workers that remain in managed cgroups.
    for pid, p in procs.items():
        if p["uid"] == UID and p["cgroup"] in (
            "/contentverse-priority", "/contentverse-secondary"
        ) and pid not in roles:
            name = pm2_name(pid)
            if name == "next-app" or name in SCORES:
                roles[pid] = name

    changed = True
    while changed:
        changed = False
        for pid, p in procs.items():
            if pid in roles or p["uid"] != UID:
                continue
            parent = roles.get(p["ppid"])
            if parent == "next-app" or parent in SCORES:
                roles[pid] = parent
                changed = True

    for pid, p in procs.items():
        cg = p["cgroup"]
        if cg == "/system.slice/nginx.service":
            roles[pid] = "nginx"
        elif cg == "/system.slice/postgresql.service":
            roles[pid] = "postgresql"
        elif cg == "/system.slice/sshd.service" or cg.startswith("/system.slice/sshd"):
            roles[pid] = "sshd"
    return roles


def setup_cgroups():
    for path in (PRIORITY, SECONDARY):
        os.makedirs(path, exist_ok=True)
    # Best-effort protection: reclaim other groups first under memory pressure.
    ensure(PRIORITY + "/memory.low", 1024 * MB)
    ensure(PRIORITY + "/memory.max", "max")
    ensure(PRIORITY + "/cpu.weight", 1000)
    ensure(PRIORITY + "/io.weight", "default 1000")
    ensure(SECONDARY + "/memory.low", 0)
    ensure(SECONDARY + "/memory.max", "max")
    ensure(SECONDARY + "/cpu.weight", 100)
    ensure(SECONDARY + "/io.weight", "default 100")


applied = {}


def apply_priorities():
    setup_cgroups()
    procs = processes()
    roles = classify(procs)
    live = set()
    for pid, role in roles.items():
        p = procs[pid]
        key = (pid, p["start"], role)
        live.add(key)
        try:
            base = "/proc/%d" % pid
            if role == "next-app":
                score, target = -800, PRIORITY
            elif role in SCORES:
                score, target = SCORES[role], SECONDARY
            elif role in ("pm2", "nginx", "postgresql"):
                score, target = -900, None
            elif role == "sshd":
                score, target = -500, None
            else:
                continue

            current = read(base + "/oom_score_adj")
            if current and int(current) != -1000 and int(current) != score:
                write(base + "/oom_score_adj", score)

            if target:
                desired = "/" + os.path.basename(target)
                if p["cgroup"] != desired:
                    write(target + "/cgroup.procs", pid)

            if key not in applied:
                if role == "next-app":
                    os.setpriority(os.PRIO_PROCESS, pid, -3)
                    subprocess.run(["/usr/bin/ionice", "-c", "2", "-n", "0", "-p", str(pid)],
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=3)
                elif role in SCORES:
                    os.setpriority(os.PRIO_PROCESS, pid, 5)
                    subprocess.run(["/usr/bin/ionice", "-c", "2", "-n", "7", "-p", str(pid)],
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=3)
                applied[key] = True
        except (FileNotFoundError, ProcessLookupError):
            continue
        except Exception as exc:
            log("Could not apply priority to pid %d (%s): %s" % (pid, role, exc))
    for key in list(applied):
        if key not in live:
            del applied[key]
    return procs, roles


def pm2(*args, **kwargs):
    timeout = kwargs.get("timeout", 35)
    if not daemon_pid(processes()):
        raise RuntimeError("PM2 daemon is not running")
    cmd = ["/usr/sbin/runuser", "-u", "ec2-user", "--", "/usr/bin/env",
           "HOME=" + HOME, "PM2_HOME=" + HOME + "/.pm2",
           "PATH=" + ENV["PATH"], "PM2_DISCRETE_MODE=true",
           "/usr/bin/pm2"] + list(args)
    return subprocess.run(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                          stderr=subprocess.PIPE, universal_newlines=True,
                          timeout=timeout, env=ENV, cwd=HOME)


def pm2_list():
    result = pm2("jlist", timeout=15)
    if result.returncode:
        raise RuntimeError("Unable to read PM2 process list")
    start = result.stdout.find("[")
    data = json.loads(result.stdout[start:])
    return {p["name"]: p for p in data}


def save_state(state):
    os.makedirs(STATE_DIR, mode=0o700, exist_ok=True)
    tmp = STATE_FILE + ".tmp"
    with open(tmp, "w") as f:
        json.dump(state, f, indent=2)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, STATE_FILE)


def load_state():
    if os.path.exists(STATE_FILE):
        with open(STATE_FILE) as f:
            return json.load(f)
    return {"paused": {}, "last_action": 0, "health_restarts": []}


def deploying():
    try:
        st = os.stat(HOME + "/.contentverse-release.lock")
    except OSError:
        return False
    inode = str(st.st_ino)
    for line in read("/proc/locks").splitlines():
        for field in line.split():
            parts = field.split(":")
            if len(parts) == 3 and parts[2] == inode:
                return True
    return os.path.exists("/run/contentverse-priority-maintenance")


def rss(pid):
    for line in read("/proc/%d/status" % pid).splitlines():
        if line.startswith("VmRSS:"):
            return int(line.split()[1]) // 1024
    return 0


def healthy():
    req = urllib.request.Request(
        "http://127.0.0.1:3000/robots.txt",
        headers={"Host": "contentverse.co.in", "User-Agent": "ContentVerse-local-healthcheck"},
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as response:
            return response.status < 500
    except urllib.error.HTTPError as exc:
        return exc.code < 500
    except Exception:
        return False


class Guard:
    def __init__(self):
        self.state = load_state()
        self.low_count = 0
        self.healthy_since = None
        self.last_health = time.monotonic()
        self.health_failures = 0
        self.started = time.monotonic()

    def pause_group(self, available):
        apps = pm2_list()
        paused = self.state["paused"]
        for group in GROUPS:
            candidates = [n for n in group if n in apps and apps[n]["pm2_env"]["status"] == "online"]
            if not candidates:
                continue
            for name in candidates:
                app = apps[name]
                # Record ownership before stopping so restoration survives a guard restart.
                paused[name] = {
                    "time": time.time(),
                    "memory": max(80, int(app.get("monit", {}).get("memory", 0) / MB)),
                }
                self.state["last_action"] = time.time()
                save_state(self.state)
                log("Memory pressure: available=%d MB; pausing %s to protect ContentVerse" % (available, name))
                try:
                    result = pm2("stop", str(app["pm_id"]), timeout=35)
                    if result.returncode:
                        log("PM2 stop failed for %s" % name)
                except subprocess.TimeoutExpired:
                    log("PM2 stop timed out for %s" % name)
                # If PM2 could not stop it, terminate only the remaining secondary processes.
                procs = processes()
                roles = classify(procs)
                remaining = [pid for pid, role in roles.items() if role == name]
                if remaining:
                    for pid in remaining:
                        try:
                            os.kill(pid, signal.SIGKILL)
                        except ProcessLookupError:
                            pass
                    try:
                        pm2("stop", str(app["pm_id"]), timeout=10)
                    except Exception as exc:
                        log("Could not finalize stop of %s: %s" % (name, exc))
                current = memory().get("MemAvailable", 0)
                if current >= 300:
                    break
            self.healthy_since = None
            return True
        log("Memory pressure remains, but no secondary applications are running")
        return False

    def restore_one(self, available):
        paused = self.state["paused"]
        apps = pm2_list()
        # Restore the main secondary websites before background and staging workers.
        order = [name for group in reversed(GROUPS) for name in reversed(group)]
        for name in order:
            if name not in paused:
                continue
            app = apps.get(name)
            if app is None:
                log("Removing deleted application from recovery state: %s" % name)
                del paused[name]
                save_state(self.state)
                continue
            status = app["pm2_env"]["status"]
            if status == "online":
                del paused[name]
                save_state(self.state)
                continue
            needed = max(450, paused[name].get("memory", 80) + 350)
            if available < needed or not healthy():
                return
            log("Memory recovered: available=%d MB; restoring %s" % (available, name))
            result = pm2("restart", str(app["pm_id"]), timeout=35)
            self.state["last_action"] = time.time()
            if result.returncode == 0:
                del paused[name]
            else:
                log("Could not restore %s; will retry later" % name)
            save_state(self.state)
            return

    def check_health(self):
        if time.monotonic() - self.started < 120 or deploying():
            self.health_failures = 0
            return
        if healthy():
            self.health_failures = 0
            return
        self.health_failures += 1
        log("ContentVerse health check failed (%d/6)" % self.health_failures)
        if self.health_failures < 6:
            return

        apps = pm2_list()
        app = apps.get("next-app")
        if not app or deploying():
            return
        env = app["pm2_env"]
        if env["status"] == "stopped":
            # Respect an intentional manual stop.
            return
        if env["status"] == "online" and time.time() * 1000 - env.get("pm_uptime", 0) < 120000:
            return
        now = time.time()
        recent = [t for t in self.state.get("health_restarts", []) if now - t < 3600]
        if len(recent) >= 3 or (recent and now - recent[-1] < 300):
            return

        available = memory().get("MemAvailable", 0)
        if available < 350:
            self.pause_group(available)
        if healthy() or deploying():
            self.health_failures = 0
            return
        recent.append(now)
        self.state["health_restarts"] = recent
        save_state(self.state)
        log("Restarting unresponsive ContentVerse")
        result = pm2("restart", str(app["pm_id"]), timeout=40)
        log("ContentVerse recovery restart exit code: %d" % result.returncode)
        self.health_failures = 0

    def tick(self):
        apply_priorities()
        available = memory().get("MemAvailable")
        if available is None:
            return
        now = time.time()
        elapsed = now - self.state.get("last_action", 0)
        full = pressure()
        low = available < 220 or (available < 320 and full >= 20)
        self.low_count = self.low_count + 1 if low else 0

        if (available < 130 and elapsed >= 3) or (self.low_count >= 2 and elapsed >= 10):
            if daemon_pid(processes()):
                self.pause_group(available)
                # Avoid repeated logging and repeated PM2 calls if nothing remains.
                self.state["last_action"] = time.time()
                save_state(self.state)
            self.low_count = 0
        elif self.state["paused"]:
            if available >= 450 and full < 5:
                if self.healthy_since is None:
                    self.healthy_since = now
                if now - self.healthy_since >= 180 and elapsed >= 180 and not deploying():
                    if daemon_pid(processes()):
                        self.restore_one(available)
            else:
                self.healthy_since = None

        if time.monotonic() - self.last_health >= 30:
            self.last_health = time.monotonic()
            if daemon_pid(processes()):
                self.check_health()


def main():
    import sys
    if "--once" in sys.argv:
        procs, roles = apply_priorities()
        for pid, role in sorted(roles.items()):
            log("%d %s oom=%s cgroup=%s" % (
                pid, role, read("/proc/%d/oom_score_adj" % pid),
                read("/proc/%d/cgroup" % pid)))
        return
    os.makedirs(STATE_DIR, mode=0o700, exist_ok=True)
    lock = open(STATE_DIR + "/guard.lock", "w")
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    guard = Guard()
    log("ContentVerse priority guard started")
    while True:
        try:
            guard.tick()
        except Exception as exc:
            log("Guard error: %s: %s" % (type(exc).__name__, exc))
        time.sleep(2)


if __name__ == "__main__":
    main()
