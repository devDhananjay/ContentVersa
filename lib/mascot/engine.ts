import type {
  MascotEmotion,
  MascotGesture,
  MascotSnapshot,
  MascotState,
  MascotViseme,
} from "./types";

type Listener = (snapshot: MascotSnapshot) => void;

const GESTURE_DURATIONS: Record<MascotGesture, number> = {
  waveHello: 2.6,
  waveGoodbye: 2.6,
  thumbsUp: 2.2,
  clap: 2.4,
  point: 2.2,
  thinkChin: 3.2,
  typeLaptop: 3.6,
  stretch: 2.8,
  dance: 3.6,
  celebrate: 3.0,
  scratchHead: 2.5,
  speakHands: 2.4,
  nodYes: 1.6,
  shakeNo: 1.6,
};

const GESTURE_PRIORITY: Record<MascotGesture, number> = {
  celebrate: 5,
  dance: 5,
  waveHello: 4,
  waveGoodbye: 4,
  thumbsUp: 3,
  clap: 3,
  point: 3,
  nodYes: 3,
  shakeNo: 3,
  scratchHead: 2,
  thinkChin: 2,
  typeLaptop: 2,
  stretch: 1,
  speakHands: 1,
};

const EMOTION_TO_STATE: Record<MascotEmotion, MascotState> = {
  happy: "HAPPY",
  excited: "HAPPY",
  laughing: "HAPPY",
  shy: "HAPPY",
  curious: "IDLE",
  neutral: "IDLE",
  sad: "SAD",
  worried: "SAD",
  thinking: "THINKING",
  confused: "CONFUSED",
  surprised: "SURPRISED",
  sleeping: "SLEEPING",
  listening: "LISTENING",
  talking: "SPEAKING",
  celebrating: "CELEBRATING",
};

export class MascotEngine {
  private listeners = new Set<Listener>();
  private snapshot: MascotSnapshot = {
    state: "IDLE",
    emotion: "happy",
    emotionIntensity: 0.85,
    gesture: null,
    gestureElapsed: 0,
    gestureDuration: 0,
    speaking: false,
    listening: false,
    lipLevel: 0,
    viseme: "neutral",
    mouthOpen: 0,
    mouthWidth: 1,
    mouthRound: 0,
    cursorX: 0,
    cursorY: 0,
    animationSpeed: 1,
    inactivitySeconds: 0,
  };
  private sleepAfterSeconds = 45;

  setSleepAfterSeconds(seconds: number) {
    this.sleepAfterSeconds = Math.max(8, seconds);
  }
  private lastActivityMs = Date.now();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): MascotSnapshot {
    return { ...this.snapshot };
  }

  private emit() {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) fn(snap);
  }

  private touchActivity() {
    this.lastActivityMs = Date.now();
    this.snapshot.inactivitySeconds = 0;
  }

  setAnimationSpeed(speed: number) {
    this.snapshot.animationSpeed = Math.max(0.25, Math.min(2, speed));
    this.emit();
  }

  setCursorTarget(nx: number, ny: number) {
    this.snapshot.cursorX = Math.max(-1, Math.min(1, nx));
    this.snapshot.cursorY = Math.max(-1, Math.min(1, ny));
    if (this.snapshot.state === "SLEEPING") {
      this.wakeUp();
    } else {
      this.touchActivity();
    }
  }

  setLipLevel(level: number) {
    this.snapshot.lipLevel = Math.max(0, Math.min(1, level));
  }

  setViseme(viseme: MascotViseme, open: number, width: number, round: number) {
    this.snapshot.viseme = viseme;
    this.snapshot.mouthOpen = Math.max(0, Math.min(1, open));
    this.snapshot.mouthWidth = Math.max(0.55, Math.min(1.4, width));
    this.snapshot.mouthRound = Math.max(0, Math.min(1, round));
    this.snapshot.lipLevel = this.snapshot.mouthOpen;
  }

  setEmotion(emotion: MascotEmotion, intensity = 0.85) {
    this.touchActivity();
    this.snapshot.emotion = emotion;
    this.snapshot.emotionIntensity = Math.max(0.1, Math.min(1, intensity));
    if (!this.snapshot.speaking && !this.snapshot.listening) {
      this.snapshot.state = EMOTION_TO_STATE[emotion];
    }
    this.emit();
  }

  playGesture(gesture: MascotGesture, force = false) {
    this.touchActivity();
    if (this.snapshot.state === "SLEEPING") {
      this.snapshot.state = "IDLE";
      this.snapshot.emotion = "happy";
    }
    const current = this.snapshot.gesture;
    if (
      !force &&
      current &&
      GESTURE_PRIORITY[current] > GESTURE_PRIORITY[gesture] &&
      this.snapshot.gestureElapsed < this.snapshot.gestureDuration * 0.75
    ) {
      return;
    }
    this.snapshot.gesture = gesture;
    this.snapshot.gestureElapsed = 0;
    this.snapshot.gestureDuration = GESTURE_DURATIONS[gesture];
    this.emit();
  }

  wave() {
    this.snapshot.state = "GREETING";
    this.snapshot.emotion = "happy";
    this.playGesture("waveHello", true);
  }

  startListening() {
    this.touchActivity();
    this.snapshot.listening = true;
    this.snapshot.speaking = false;
    this.snapshot.state = "LISTENING";
    this.snapshot.emotion = "listening";
    this.snapshot.gesture = null;
    this.emit();
  }

  stopListening() {
    this.snapshot.listening = false;
    if (this.snapshot.state === "LISTENING") {
      this.snapshot.state = "IDLE";
      this.snapshot.emotion = "happy";
    }
    this.emit();
  }

  startThinking() {
    this.touchActivity();
    this.snapshot.listening = false;
    this.snapshot.speaking = false;
    this.snapshot.state = "THINKING";
    this.snapshot.emotion = "thinking";
    this.playGesture("thinkChin", true);
  }

  startSpeaking(emotion: MascotEmotion = "talking") {
    this.touchActivity();
    this.snapshot.listening = false;
    this.snapshot.speaking = true;
    this.snapshot.state = "SPEAKING";
    this.snapshot.emotion = emotion;
    this.playGesture("speakHands");
    this.emit();
  }

  stopSpeaking() {
    this.snapshot.speaking = false;
    this.snapshot.lipLevel = 0;
    this.snapshot.viseme = "neutral";
    this.snapshot.mouthOpen = 0;
    this.snapshot.mouthWidth = 1;
    this.snapshot.mouthRound = 0;
    if (this.snapshot.state === "SPEAKING") {
      this.snapshot.state = "IDLE";
      this.snapshot.emotion = "happy";
    }
    this.emit();
  }

  celebrate() {
    this.touchActivity();
    this.snapshot.state = "CELEBRATING";
    this.snapshot.emotion = "celebrating";
    this.playGesture("celebrate", true);
  }

  showError() {
    this.touchActivity();
    this.snapshot.speaking = false;
    this.snapshot.listening = false;
    this.snapshot.state = "ERROR";
    this.snapshot.emotion = "worried";
    this.playGesture("scratchHead", true);
  }

  sleep() {
    this.snapshot.speaking = false;
    this.snapshot.listening = false;
    this.snapshot.lipLevel = 0;
    this.snapshot.gesture = null;
    this.snapshot.state = "SLEEPING";
    this.snapshot.emotion = "sleeping";
    this.emit();
  }

  wakeUp() {
    this.touchActivity();
    if (this.snapshot.state === "SLEEPING") {
      this.snapshot.state = "GREETING";
      this.snapshot.emotion = "surprised";
      this.playGesture("stretch", true);
    }
  }

  resetToIdle() {
    this.touchActivity();
    this.snapshot.speaking = false;
    this.snapshot.listening = false;
    this.snapshot.lipLevel = 0;
    this.snapshot.gesture = null;
    this.snapshot.state = "IDLE";
    this.snapshot.emotion = "happy";
    this.snapshot.emotionIntensity = 0.85;
    this.emit();
  }

  onTap() {
    if (this.snapshot.state === "SLEEPING") {
      this.wakeUp();
      return;
    }
    const cuteGestures: MascotGesture[] = ["waveHello", "thumbsUp", "nodYes", "dance"];
    const pick = cuteGestures[Math.floor(Math.random() * cuteGestures.length)];
    this.setEmotion("excited", 0.9);
    this.playGesture(pick, true);
  }

  tick(deltaSeconds: number) {
    const dt = Math.min(deltaSeconds, 0.1) * this.snapshot.animationSpeed;
    if (this.snapshot.gesture) {
      this.snapshot.gestureElapsed += dt;
      if (this.snapshot.gestureElapsed >= this.snapshot.gestureDuration) {
        this.snapshot.gesture = null;
        this.snapshot.gestureElapsed = 0;
        this.snapshot.gestureDuration = 0;
        if (this.snapshot.state === "GREETING" || this.snapshot.state === "CELEBRATING") {
          this.snapshot.state = "IDLE";
          this.snapshot.emotion = "happy";
        }
        this.emit();
      }
    }

    if (
      !this.snapshot.speaking &&
      !this.snapshot.listening &&
      this.snapshot.state !== "SLEEPING"
    ) {
      const idleFor = (Date.now() - this.lastActivityMs) / 1000;
      this.snapshot.inactivitySeconds = idleFor;
      if (idleFor >= this.sleepAfterSeconds) {
        this.sleep();
      }
    }
  }
}
