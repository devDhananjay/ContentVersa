# Versie AI 2.0

Versie uses the existing ContentVerse launcher and chat endpoint. Versie AI 2.0 is live on ContentVerse as build `hnogyK4qntNWs141nULiu`.

## Audit findings

- The floating assistant used rule-based navigation first and returned a generic fallback when general AI failed. The full AI hub had a separate response path.
- ContentVerse already had a unified tool catalog, tool guides, a public site index, published-content search, calculator engines, and live data adapters. The existing assistant used only part of that knowledge.
- Browser speech synthesis, recorded Hindi audio, browser recognition, and on-device transcription were available. The floating assistant auto-played its greeting and had few playback controls.
- The existing route already enforced per-user and per-IP quotas. It lacked a byte limit for request bodies and a streamed response contract.

## Runtime architecture

1. The existing launcher sends a version 2 request to `POST /api/help/chat`. Existing callers keep the JSON contract and the voice-ticket fields they already use. The full AI hub retains its existing modes. Versie receives newline-delimited JSON with text deltas and a final result.
2. The server validates the body, applies the existing user/IP quotas, and adds workload and upload quotas. Deterministic paths handle approved calculators and verified feeds. Other questions use Gemini with the version-controlled Versie personality and bounded recent conversation context.
3. Gemini returns provider deltas. The orchestration tries the existing model chain and prefers Flash-Lite for short turns. It handles model-specific quota cooldowns and timeouts. If Gemini drops a streaming reply after sending some text, Versie requests one concise, complete replacement. The partial draft is discarded if recovery fails. Text-only OpenAI fallback can be explicitly enabled using the project's existing integration.
4. The UI renders the final response as Markdown with code highlighting. Server-generated tool links are shown separately. Raw HTML and remote Markdown images are disabled, and inline Markdown links do not navigate.
5. Browser speech uses the selected or detected response language. Local deterministic replies and trusted provider output follow the same display and playback pipeline.

## Knowledge, actions and current data

- The tool registry is derived from the existing unified catalog. Adding a catalog entry updates Versie's knowledge when the application is rebuilt. The knowledge layer ranks catalog names and aliases and reuses existing typo and synonym matching. It includes tool guide excerpts, FAQs, public modules, guide metadata and the current registered page or tool when available.
- Verified links come from server-side registries and existing published-content search. A tool can be discovered without a dedicated Versie prompt entry.
- EMI and SIP execute in chat using the existing calculator engines. Input schemas constrain the amount, percentage and duration. Follow-ups combine loan or investment parameters across the recent exchange. The result identifies the inputs used, and the verified calculator link opens the full tool.
- Current time uses the server clock in India time. Weather and currency conversion use the existing Open-Meteo and Frankfurter routes. Existing market, gold, trends and published-content integrations provide other supported lookups. Unavailable feeds are reported as unavailable.

## Voice, language and chat

- English remains the default. Hindi selection requests Devanagari text and Hindi voice. Auto mode matches conversational language and script, including Roman Hinglish. Automatic speech-language matching uses common script and phrase heuristics.
- A free browser voice reads replies and can replay responses on demand. Opening the launcher plays a greeting when sound is enabled. Versie uses the original recording for Hindi and the browser voice for English. **Read aloud** can replay either greeting.
- The mic requires an explicit click. Users can opt in to hands-free turns after activation. Browser recognition and the existing on-device fallback support English and Hindi. Speaking speed, stop, pause and resume are available for supported synthesized playback.
- The conversation shows streaming text, tool links, copy, regenerate, stop and new chat controls. Recent messages stay in the current browser component's memory. A new chat clears those messages and the pending attachment.
- Text, CSV and Markdown attachments support small UTF-8 files with a 10,000-character limit. PDFs and PNG, JPEG and WebP images support files up to 512 KiB. Sending a file shares its contents with Gemini for that turn. The application does not write uploads to disk or keep a permanent attachment store.

## Security, data and monitoring

- Provider keys stay server-side. Structured calculator inputs and server-owned execution paths are separate from model output.
- Attachments have request-size, extension, Base64, content-signature and usage checks. Send only files you intend to share with the provider. Retrieved content and attachments are passed as untrusted context.
- No migration is required. There is no new account-linked memory, database message storage or provider-side file handle.
- Optional metrics record reply source, latency, token counts, voice-question counts, calculator runs, attachments and verified tool recommendations. Redis provides rolling seven-day totals under the existing admin analytics page. Metric records contain no raw question, conversation text, upload contents or user identifiers. Redis totals expire after 30 days.

## Configuration

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Existing Gemini credential for general, writing, multilingual and file answers |
| `GEMINI_TEXT_MODEL` | Existing model override in the model chain |
| `GEMINI_ALLOW_BACKGROUND` | Existing opt-out for Gemini chat features |
| `VERSIE_ALLOW_OPENAI_FALLBACK` | Defaults to false. Enables text-only fallback using an already configured OpenAI key |
| `OPENAI_API_KEY` and `OPENAI_MODEL` | Existing settings used when fallback is opted in |
| `VERSIE_METRICS` and `REDIS_URL` | Optional aggregates and admin view |

## Files

| Area | Files |
| --- | --- |
| Existing interface | `components/home/home-versie-buddy.tsx`, `lib/mascot/speech.ts` |
| Response rendering | `components/mascot/versie-markdown.tsx` |
| Streaming and validation | `app/api/help/chat/route.ts`, `lib/versie/client.ts`, `lib/versie/protocol.ts`, `lib/versie/request.ts` |
| Orchestration and language | `lib/versie/respond.ts`, `lib/versie/prompt.ts`, `lib/versie/language.ts`, `lib/ai/gemini.ts`, `lib/ai/openai-text.ts`, `lib/ai/assist.ts` |
| Knowledge and actions | `lib/versie/knowledge.ts`, `lib/versie/calculators.ts`, `lib/versie/live-data.ts`, `app/api/tools/currency/route.ts`, `app/api/tools/weather/route.ts` |
| Monitoring and configuration | `app/admin/analytics/page.tsx`, `lib/versie/metrics.ts`, `.env.example` |
| Verification | `scripts/tests/versie-ai.ts`, `scripts/tests/versie-ai-browser.cjs`, `tsconfig.json` |

## Local checks and production handoff

Run from the repository root.

```sh
NODE_OPTIONS="--require=$PWD/scripts/tests/mock-server-only.cjs" npx tsx --test scripts/tests/versie-ai.ts
npm run lint
npx tsc --noEmit --incremental false
npm run build:server
```

Recorded verification:

- 134 Versie unit and integration cases passed. These cover calculator math, conversational parameter reuse, language matching, registry discovery, live-feed adapters, schema validation, safe links, streamed provider failures and request cancellation.
- The existing catalog tests passed 43 search queries and checked 524 unique registry entries and 362 calculators. The existing priority tool output checks passed.
- The existing lint command completed with zero errors and 12 pre-existing warnings. Type checking passed. Generated standalone files under `build/` are excluded from source type checking.
- Local Chromium desktop and mobile viewport checks covered the real chat API contract and EMI result, burst rate limiting, the existing Hindi audio, browser speech requests, simulated mic permission denial, streaming interruptions, stop, copy-ready rendering, regenerate, file submission and new chat.
- Real Gemini Flash-Lite calls streamed successful English and Hindi replies and extracted values from synthetic CSV and PDF files. Browser speech assertions used a controlled Web Speech fixture. The reviewed local HTTP endpoint also streamed a real Hindi Gemini reply.

- WebKit with an iPhone-sized viewport over local HTTPS passed launcher, real EMI stream, mute and new chat checks.
- The reviewed standalone production build packaged successfully. Local HEAD checks returned HTTP 200 for the homepage, tools, EMI, SIP, 20 KB image compression, the greeting, CSS and JavaScript. The broader release script timed out on the local standalone preview. After the production rollout, the public release suite passed all 79 checks, including complete HTML responses and CSS and JavaScript assets. Live desktop and mobile checks verified the launcher, the streamed EMI result and language-aware browser speech. Live Gemini returned streamed English and Hindi replies.

Open the local site and select **Ask Versie AI**. The browser test expects the URL of a running local preview and Playwright available through `PLAYWRIGHT_MODULE` or the standard package resolver.

```sh
node scripts/tests/versie-ai-browser.cjs http://127.0.0.1:3000
```

This release used the staged rollout and static-access checks in `GEMINI.md`. The rollback build is `build.before-versie-v5`. Future production activations require explicit approval and the same asset, greeting audio, version 2 stream, and public release checks.

## Readiness and remaining coverage

- Provider quotas and browser/device voice availability affect real use. Native speech recognition and a simulated mobile viewport are separate from physical Android and iOS testing.
- General file analysis covers small supported media and text formats. Large PDFs, Office documents, arbitrary tool execution, and file transformations remain in ContentVerse's dedicated tools.
- Conversational memory is session-only and bounded. Persistent account history and generated conversation summaries are outside the current implementation.
- Published-content retrieval uses the existing public search index. Coverage depends on catalog entries, registered guides, public page metadata, and published content available to search.
- Production-scale load tests, distributed rate-limit verification, Redis dashboard data, query trend and satisfaction reporting, and cost estimates require separate verification or implementation.

## Provider references

- [Gemini streaming generation](https://ai.google.dev/api/generate-content)
- [Gemini document processing](https://ai.google.dev/gemini-api/docs/document-processing)
- [Gemini image understanding](https://ai.google.dev/gemini-api/docs/image-understanding)
