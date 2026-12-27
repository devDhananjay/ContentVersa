/**
 * Google Gemini API — text + image generation.
 * Set GEMINI_API_KEY in .env (from Google AI Studio).
 * Optional GEMINI_BLOG_API_KEY — used only for create-blog / generate-from-title.
 */

const GEMINI_IMAGE_MODEL =
  process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-2.5-flash-image";

export type GeminiFailure = {
  status: number;
  quotaExceeded: boolean;
  message: string;
};

export type GeminiCallOptions = {
  /** Override API key (e.g. dedicated create-blog key). */
  apiKey?: string;
  signal?: AbortSignal;
  retryTransient?: boolean;
};

function apiKey(override?: string) {
  return override?.trim() || process.env.GEMINI_API_KEY?.trim() || "";
}

/** Dedicated key for create-blog; falls back to GEMINI_API_KEY. */
export function getGeminiBlogApiKey() {
  return (
    process.env.GEMINI_BLOG_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    ""
  );
}

export function isGeminiConfigured() {
  return Boolean(apiKey());
}

export function isGeminiBlogConfigured() {
  return Boolean(getGeminiBlogApiKey());
}

let backgroundQuotaCooldownUntil = 0;

/**
 * Background/free Gemini features run on Gemini when quota is available,
 * and automatically switch to local fallback for 10 minutes when Gemini hits 429 quota exceeded.
 */
export function isBackgroundGeminiEnabled() {
  if (process.env.GEMINI_ALLOW_BACKGROUND === "false") return false;
  return Date.now() >= backgroundQuotaCooldownUntil;
}

function textModels(): string[] {
  const configured = process.env.GEMINI_TEXT_MODEL?.trim();
  const chain = [
    configured,
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
  ].filter((m): m is string => Boolean(m));
  return [...new Set(chain)];
}

function parseGeminiFailure(status: number, body: string): GeminiFailure {
  let message = `Gemini API error (${status})`;
  try {
    const parsed = JSON.parse(body) as {
      error?: { message?: string };
    };
    if (parsed.error?.message) message = parsed.error.message;
  } catch {
    if (body) message = body.slice(0, 280);
  }
  const quotaExceeded =
    status === 429 ||
    /quota|RESOURCE_EXHAUSTED|rate.?limit/i.test(message);
  return { status, quotaExceeded, message };
}

type GeminiTextResponse = {
  candidates?: Array<{ finishReason?: string; content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
};
type GeminiChatContent = { role: "user" | "model"; parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> };

async function geminiGenerate(
  model: string,
  body: object,
  options?: GeminiCallOptions
): Promise<
  | { ok: true; data: GeminiTextResponse }
  | { ok: false; failure: GeminiFailure }
> {
  const key = apiKey(options?.apiKey);
  if (!key) {
    return {
      ok: false,
      failure: {
        status: 503,
        quotaExceeded: false,
        message: "GEMINI_API_KEY not configured",
      },
    };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

  const post = async () => {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
        signal: options?.signal,
      });
      const text = await res.text().catch(() => "");
      return { res, text };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Gemini network request failed";
      return {
        res: { ok: false, status: 503 } as Response,
        text: JSON.stringify({
          error: { message, status: "UNAVAILABLE" },
        }),
      };
    }
  };

  let { res, text } = await post();

  if (options?.retryTransient !== false && (res.status === 429 || res.status === 503)) {
    const retrySec =
      res.status === 429
        ? Number(text.match(/retry in ([\d.]+)s/i)?.[1] ?? 10)
        : 8;
    await new Promise((r) =>
      setTimeout(r, Math.min(Math.max(retrySec, 5) * 1000, 25000))
    );
    ({ res, text } = await post());
  }

  if (!res.ok) {
    console.error(`[gemini ${model}]`, res.status, text.slice(0, 400));
    const failure = parseGeminiFailure(res.status, text);
    if (failure.quotaExceeded) {
      backgroundQuotaCooldownUntil = Date.now() + 10 * 60_000;
    }
    return { ok: false, failure };
  }

  try {
    return {
      ok: true,
      data: JSON.parse(text) as GeminiTextResponse,
    };
  } catch {
    return {
      ok: false,
      failure: {
        status: 500,
        quotaExceeded: false,
        message: "Invalid Gemini response",
      },
    };
  }
}

function extractText(data: {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}): string | null {
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join("")
    .trim();
  return text || null;
}

async function generateAcrossModels(
  buildBody: (model: string) => object,
  options?: GeminiCallOptions
): Promise<
  | { ok: true; text: string; model: string }
  | { ok: false; failure: GeminiFailure }
> {
  const models = textModels();
  let lastFailure: GeminiFailure = {
    status: 503,
    quotaExceeded: false,
    message: "No Gemini text models configured",
  };

  for (const model of models) {
    if (options?.signal?.aborted) break;
    const result = await geminiGenerate(model, buildBody(model), options);
    if (!result.ok) {
      lastFailure = result.failure;
      if (result.failure.quotaExceeded) continue;
      continue;
    }
    const text = extractText(result.data);
    if (text) return { ok: true, text, model };
  }

  return { ok: false, failure: lastFailure };
}

export async function callGeminiText(
  system: string,
  user: string,
  maxTokens = 512,
  options?: GeminiCallOptions
): Promise<string | null> {
  const result = await generateAcrossModels(
    () => ({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user.slice(0, 14000) }] }],
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature: 0.6,
      },
    }),
    options
  );

  return result.ok ? result.text : null;
}

/** Structured JSON via Gemini response schema (2.5+). */
export async function callGeminiJson<T>(
  system: string,
  user: string,
  responseSchema: object,
  maxTokens = 8192,
  options?: GeminiCallOptions & { maxInputChars?: number; temperature?: number }
): Promise<T | null> {
  const maxInput = options?.maxInputChars ?? 14_000;
  const temperature = options?.temperature ?? 0.7;
  const result = await generateAcrossModels(
    () => ({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user.slice(0, maxInput) }] }],
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature,
        responseMimeType: "application/json",
        responseSchema,
      },
    }),
    { apiKey: options?.apiKey }
  );

  if (!result.ok) return null;

  try {
    return JSON.parse(result.text) as T;
  } catch {
    console.error("[gemini json] parse failed", result.text.slice(0, 200));
    return null;
  }
}

export async function callGeminiJsonWithMeta<T>(
  system: string,
  user: string,
  responseSchema: object,
  maxTokens = 8192,
  options?: GeminiCallOptions
): Promise<
  | { ok: true; data: T; model: string }
  | { ok: false; failure: GeminiFailure }
> {
  const result = await generateAcrossModels(
    () => ({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user.slice(0, 14000) }] }],
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema,
      },
    }),
    options
  );

  if (!result.ok) return result;

  try {
    return { ok: true, data: JSON.parse(result.text) as T, model: result.model };
  } catch {
    return {
      ok: false,
      failure: {
        status: 500,
        quotaExceeded: false,
        message: "Gemini returned invalid JSON",
      },
    };
  }
}

export async function callGeminiTextWithMeta(
  system: string,
  user: string,
  maxTokens = 8192,
  options?: GeminiCallOptions
): Promise<
  | { ok: true; text: string; model: string }
  | { ok: false; failure: GeminiFailure }
> {
  return generateAcrossModels(
    () => ({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user.slice(0, 14000) }] }],
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature: 0.6,
      },
    }),
    options
  );
}

/** Vision + JSON — e.g. receipt / UPI screenshot parsing. */
export async function callGeminiVisionJson<T>(
  system: string,
  userText: string,
  image: { mimeType: string; data: string },
  responseSchema: object,
  maxTokens = 1024
): Promise<T | null> {
  const result = await generateAcrossModels(() => ({
    systemInstruction: { parts: [{ text: system }] },
    contents: [
      {
        role: "user",
        parts: [
          { text: userText.slice(0, 4000) },
          { inlineData: { mimeType: image.mimeType, data: image.data } },
        ],
      },
    ],
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature: 0.2,
      responseMimeType: "application/json",
      responseSchema,
    },
  }));

  if (!result.ok) return null;

  try {
    return JSON.parse(result.text) as T;
  } catch {
    console.error("[gemini vision json] parse failed", result.text.slice(0, 200));
    return null;
  }
}

function imageModels(): string[] {
  const configured = process.env.GEMINI_IMAGE_MODEL?.trim();
  const chain = [
    configured,
    GEMINI_IMAGE_MODEL,
    "gemini-2.5-flash-image",
    "gemini-3.1-flash-image",
  ].filter((m): m is string => Boolean(m));
  return [...new Set(chain)];
}

type GeminiImagePart = {
  inlineData?: { mimeType?: string; data?: string };
  inline_data?: { mime_type?: string; mimeType?: string; data?: string };
};

function extractImageDataUrl(data: {
  candidates?: { content?: { parts?: GeminiImagePart[] } }[];
}): string | null {
  const parts = data.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    const inline = part.inlineData ?? part.inline_data;
    if (inline?.data) {
      const mime =
        inline.mimeType ||
        (inline as { mime_type?: string }).mime_type ||
        "image/png";
      return `data:${mime};base64,${inline.data}`;
    }
  }
  return null;
}

export type GeminiImageResult =
  | { ok: true; dataUrl: string; model: string }
  | { ok: false; failure: GeminiFailure };

/** Returns a data URL for generated image (tries multiple image models). */
export async function callGeminiImageWithMeta(
  prompt: string
): Promise<GeminiImageResult> {
  const key = apiKey();
  if (!key) {
    return {
      ok: false,
      failure: {
        status: 503,
        quotaExceeded: false,
        message: "GEMINI_API_KEY not configured",
      },
    };
  }

  const body = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: [
              "Create a single photorealistic editorial photograph for a blog hero banner (16:9 wide shot).",
              "Match the scene description exactly — do not substitute a generic category image.",
              "No text, logos, watermarks, borders, or collage.",
              `Scene: ${prompt.slice(0, 900)}`,
            ].join(" "),
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["TEXT", "IMAGE"],
    },
  };

  let lastFailure: GeminiFailure = {
    status: 503,
    quotaExceeded: false,
    message: "Image generation failed",
  };

  for (const model of imageModels()) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      });
      const text = await res.text().catch(() => "");
      if (!res.ok) {
        lastFailure = parseGeminiFailure(res.status, text);
        console.error(`[gemini image ${model}]`, res.status, text.slice(0, 400));
        continue;
      }
      const data = JSON.parse(text) as {
        candidates?: { content?: { parts?: GeminiImagePart[] } }[];
      };
      const dataUrl = extractImageDataUrl(data);
      if (dataUrl) return { ok: true, dataUrl, model };
      lastFailure = {
        status: 500,
        quotaExceeded: false,
        message: "Gemini returned no image data",
      };
    } catch (err) {
      lastFailure = {
        status: 500,
        quotaExceeded: false,
        message: err instanceof Error ? err.message : "Image request failed",
      };
    }
  }

  return { ok: false, failure: lastFailure };
}

/** Returns a data URL for generated image. */
export async function callGeminiImage(prompt: string): Promise<string | null> {
  const result = await callGeminiImageWithMeta(prompt);
  return result.ok ? result.dataUrl : null;
}

const streamModelCooldown = new Map<string, number>();

/** Stream visible response text only. A model may be retried until the first visible chunk. */
export async function streamGeminiChat(
  system: string,
  contents: GeminiChatContent[],
  onDelta: (delta: string) => void,
  signal: AbortSignal,
  maxTokens: number,
) {
  const key = apiKey();
  if (!key || process.env.GEMINI_ALLOW_BACKGROUND === "false") return null;
  const { readEventData } = await import("@/lib/versie/protocol");
  const models = textModels();
  if (maxTokens <= 900) models.sort((a, b) => Number(b.includes("lite")) - Number(a.includes("lite")));
  for (const model of models) {
    signal.throwIfAborted();
    if ((streamModelCooldown.get(model) ?? 0) > Date.now()) continue;
    let text = "";
    let tokens: number | undefined;
    let finishReason: string | undefined;
    try {
      const connect = new AbortController();
      const connectTimer = setTimeout(() => connect.abort(), 6000);
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
        {
          method: "POST", cache: "no-store", signal: AbortSignal.any([signal, connect.signal]),
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents,
            generationConfig: { maxOutputTokens: maxTokens, temperature: 0.6 },
          }),
        },
      ).finally(() => clearTimeout(connectTimer));
      if (response.status === 429) {
        const seconds = Number(response.headers.get("Retry-After")) || 60;
        streamModelCooldown.set(model, Date.now() + Math.max(10, Math.min(seconds, 600)) * 1000);
        await response.body?.cancel();
        continue;
      }
      if (!response.ok || !response.body) {
        await response.body?.cancel();
        if ([400, 404, 502, 503, 504].includes(response.status)) continue;
        return null;
      }
      for await (const event of readEventData(response.body)) {
        const data = JSON.parse(event) as {
          error?: unknown;
          candidates?: Array<{ finishReason?: string; content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
          usageMetadata?: { totalTokenCount?: number };
        };
        if (data.error) throw new Error("Gemini stream error");
        tokens = data.usageMetadata?.totalTokenCount ?? tokens;
        const candidate = data.candidates?.[0];
        finishReason = candidate?.finishReason ?? finishReason;
        const delta = candidate?.content?.parts?.filter(part => !part.thought).map(part => part.text ?? "").join("");
        if (!delta) continue;
        const bounded = delta.slice(0, 20_000 - text.length);
        text += bounded;
        onDelta(bounded);
        if (text.length >= 20_000) return { text: text.trim(), model, tokens };
      }
      if (text && !finishReason) throw new Error("Gemini reply interrupted");
      if (text && ["STOP", "MAX_TOKENS"].includes(finishReason ?? "")) return { text: text.trim(), model, tokens };
      if (finishReason && !["STOP", "MAX_TOKENS"].includes(finishReason)) return null;
    } catch {
      if (finishReason && !["STOP", "MAX_TOKENS"].includes(finishReason)) return null;
      if (text || signal.aborted) throw new Error("Gemini reply interrupted");
    }
  }
  return null;
}

/** Recover an interrupted stream with a single complete, independently generated answer. */
export async function completeGeminiChat(system: string, contents: GeminiChatContent[], signal: AbortSignal) {
  if (signal.aborted || !apiKey() || process.env.GEMINI_ALLOW_BACKGROUND === "false") return null;
  const models = textModels().sort((a, b) => Number(b.includes("lite")) - Number(a.includes("lite")));
  const model = models.find(candidate => (streamModelCooldown.get(candidate) ?? 0) <= Date.now());
  if (!model) return null;
  const result = await geminiGenerate(model, {
    systemInstruction: { parts: [{ text: system + "\nFor this reply, keep the main answer concise and complete." }] },
    contents,
    generationConfig: { maxOutputTokens: 650, temperature: 0.5 },
  }, { signal, retryTransient: false });
  if (!result.ok) return null;
  const candidate = result.data.candidates?.[0];
  if (!candidate || !["STOP", "MAX_TOKENS"].includes(candidate.finishReason ?? "")) return null;
  const text = candidate.content?.parts?.filter(part => !part.thought).map(part => part.text ?? "").join("").trim();
  return text ? { text, model, tokens: undefined } : null;
}
