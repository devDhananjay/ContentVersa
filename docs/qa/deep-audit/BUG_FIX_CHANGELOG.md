# Bug fixes

- Corrected month-end, leap-year and daylight-saving age arithmetic. The initial date follows the browser's local calendar.
- Changed password sign-in and registration to report an unavailable database openly and handle invalid JSON as a client error. Duplicate writes return a conflict response. Mixed-case identifiers resolve consistently for new accounts and unambiguous legacy accounts.
- Preserved the PDF extraction file limit through Next.js middleware and separated missing/empty files, malformed requests, unsupported PDFs and processing failures.
- Bounded upstream market fetches. A stalled exchange no longer keeps the entire HTML response open indefinitely in the controlled preview.
- Tightened accessible names for calculator fields that also have sliders and preset controls.
- Corrected the Global1000 validator's inventory comparison and awaited interactive outputs. Updated browser fixtures for current controls and the download access contract.
- Applied compatible dependency lockfile fixes and added automated QA checks without adding runtime dependencies.

[Bug tracker and retests](BUG_TRACKER.csv)

The follow-up resolved the remaining lockfile advisories and increased the square-kilometre conversion precision after reproducing a zero result for one acre. [Follow-up regression evidence](FOLLOW_UP_REPORT.md)
