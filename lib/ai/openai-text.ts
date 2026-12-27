export async function callOpenAIText(system: string, user: string, options?: { signal?: AbortSignal; maxTokens?: number }) {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return null;
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "system", content: system }, { role: "user", content: user.slice(0, 12000) }],
      max_tokens: options?.maxTokens ?? 800,
      temperature: 0.7,
    }),
    cache: "no-store",
    signal: options?.signal,
  });
  if (!response.ok) return null;
  const data = await response.json() as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content?.trim() || null;
}
