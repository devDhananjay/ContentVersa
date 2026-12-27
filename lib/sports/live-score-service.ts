import { createServer } from "node:http";
import WebSocket, { WebSocketServer } from "ws";
import { isDatabaseConfigured } from "@/lib/prisma";
import { readLiveScoreSnapshot } from "./live-score-db";
import { syncLiveScores } from "./live-score-sync";
import {
  LIVE_SCORE_PORT, LIVE_SCORE_SOCKET_PATH, liveScoreFrame, liveScoreMatchPath,
  type LiveScoreSnapshot,
} from "./live-score-types";

const intervalMs = 15_000;
type Listener = { match?: string; alive: boolean; lastFrame?: string };
const registry = globalThis as typeof globalThis & { contentVerseLiveScores?: ReturnType<typeof createServer> };

export function startLiveScoreService() {
  if (registry.contentVerseLiveScores || !isDatabaseConfigured() || process.env.SPORTS_LIVE_SYNC === "0") return;

  let snapshot: LiveScoreSnapshot | null = null;
  const sockets = new Map<WebSocket, Listener>();
  const server = createServer((_, response) => { response.writeHead(404).end(); });
  registry.contentVerseLiveScores = server;
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024, perMessageDeflate: false });

  server.on("upgrade", (request, socket, head) => {
    const url = new URL(request.url ?? "/", "http://localhost");
    if (url.pathname !== LIVE_SCORE_SOCKET_PATH || sockets.size >= 512) {
      socket.end("HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n");
      return;
    }
    const match = liveScoreMatchPath(url.searchParams.get("match"));
    wss.handleUpgrade(request, socket, head, (client) => {
      const listener: Listener = { match, alive: true };
      sockets.set(client, listener);
      client.on("error", () => client.terminate());
      client.on("close", () => sockets.delete(client));
      client.on("pong", () => { listener.alive = true; });
      if (snapshot) {
        listener.lastFrame = JSON.stringify(liveScoreFrame(snapshot, match));
        client.send(listener.lastFrame);
      }
    });
  });

  let timer: ReturnType<typeof setTimeout> | undefined;
  async function tick() {
    try {
      snapshot ??= await readLiveScoreSnapshot();
      snapshot = await syncLiveScores(snapshot) ?? snapshot;
    } catch (error) {
      console.error("[live scores] sync failed", error);
    }

    const frames = new Map<string | undefined, string>();
    for (const [client, listener] of sockets) {
      if (!listener.alive || client.bufferedAmount > 1_000_000) {
        client.terminate();
        continue;
      }
      if (client.readyState !== WebSocket.OPEN) continue;
      listener.alive = false;
      client.ping();
      if (!snapshot) continue;
      let wire = frames.get(listener.match);
      if (!wire) {
        wire = JSON.stringify(liveScoreFrame(snapshot, listener.match));
        frames.set(listener.match, wire);
      }
      if (wire !== listener.lastFrame) {
        client.send(wire);
        listener.lastFrame = wire;
      }
    }
    if (server.listening) timer = setTimeout(() => void tick(), intervalMs);
  }

  server.on("close", () => {
    clearTimeout(timer);
    if (registry.contentVerseLiveScores === server) delete registry.contentVerseLiveScores;
  });
  server.on("error", (error: NodeJS.ErrnoException) => {
    delete registry.contentVerseLiveScores;
    // A separately launched local worker may already own the port.
    if (error.code === "EADDRINUSE" && process.env.NODE_ENV === "development") return;
    console.error("[live scores] socket failed", error);
    if (process.env.NODE_ENV === "production") process.exitCode = 1;
  });
  server.listen(LIVE_SCORE_PORT, "127.0.0.1", () => {
    console.info(`[live scores] listening on ${LIVE_SCORE_PORT}`);
    void tick();
  });
}
