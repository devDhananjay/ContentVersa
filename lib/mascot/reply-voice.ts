import { createHash } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

const audience = "contentverse-versie-speech";

function voiceConfig() {
  const apiKey = process.env.VERSIE_TTS_API_KEY?.trim();
  const voiceId = process.env.VERSIE_TTS_VOICE_ID?.trim();
  if (!apiKey || !voiceId || !/^[a-zA-Z0-9_-]+$/.test(voiceId)) return null;
  const key = createHash("sha256").update(audience + "\0" + apiKey).digest();
  return { apiKey, voiceId, key };
}

export async function issueVersieSpeechTicket(reply: string, locale: "en" | "hi") {
  const config = voiceConfig();
  const text = reply.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+|(?:^|\s)\/[\w/-]+/g, " ")
    .replace(/^[ \t]*(?:#{1,6}|[-*]|\d+\.)[ \t]+/gm, "")
    .replace(/[*_`]/g, "")
    .trim();
  if (!config || !text || text.length > 10_000) return undefined;

  return new SignJWT({ text, locale })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(audience)
    .setExpirationTime("2m")
    .sign(config.key);
}

export async function fetchVersieSpeech(ticket: string, signal: AbortSignal): Promise<Response> {
  const config = voiceConfig();
  if (!config) return new Response(null, { status: 503 });

  let text: string;
  let locale: "en" | "hi";
  try {
    const { payload } = await jwtVerify(ticket, config.key, { algorithms: ["HS256"], audience });
    if (typeof payload.text !== "string" || (payload.locale !== "en" && payload.locale !== "hi")) {
      return new Response(null, { status: 400 });
    }
    text = payload.text;
    locale = payload.locale;
  } catch {
    return new Response(null, { status: 400 });
  }

  const upstream = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${config.voiceId}?output_format=mp3_44100_96`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "xi-api-key": config.apiKey },
      body: JSON.stringify({ text, model_id: "eleven_flash_v2_5", language_code: locale }),
      cache: "no-store",
      signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
    },
  ).catch(() => null);

  if (!upstream?.ok || !upstream.body || !upstream.headers.get("content-type")?.startsWith("audio/")) {
    return new Response(null, { status: 502 });
  }
  return new Response(upstream.body, {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, no-store" },
  });
}
