# Remaining blockers

- Independent end-to-end acceptance is still incomplete across the catalog. Route, search and engine evidence and individual confirmed browser fixtures are available in the [manifest](TOOL_TEST_MANIFEST.json).
- The follow-up verified a real Gemini response, live market and currency responses, and the native iPhone Safari cases documented in the [follow-up report](FOLLOW_UP_REPORT.md). Remaining provider checks include OAuth, payments, live SMTP delivery, push notifications, storage, and provider-managed failure cases. Android and broader native-device interaction testing remain open.
- The production and full dependency audits report zero vulnerabilities. Deployment needs the supported Node runtime and explicit approval. [Production audit](evidence/follow-up/npm-audit.json) · [Full audit](evidence/follow-up/full-audit.json)
- Long-running memory, CPU, repeated heavy media processing, large-file performance, field Web Vitals and complete accessibility and visual baselines are pending.
- Complete account, admin and provider-driven route matrices still need seeded staging coverage. [Current progress](QA_PROGRESS.json)
