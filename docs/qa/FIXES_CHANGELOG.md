# ContentVerse — Fixes Changelog

- `lib/tools/packs/global500/helpers.ts`: Added `parseSafeDate()` and `clamp()` helpers.
- `lib/tools/packs/global500/batch1-daily.ts`, `batch3-education-productivity.ts`, `batch7b-india.ts`, `batch10a-calc.ts`: Replaced raw `new Date()` calls with `parseSafeDate()` and clamped date offsets (`BUG-001`..`BUG-016`, `BUG-018`..`BUG-022`).
- `lib/tools/packs/global500/batch4a-dev.ts`: Added empty-key guard in `hmac-signature-generator` (`BUG-023`).
- `lib/tools/packs/global500/batch5a-doc-calc.ts`: Clamped ND filter `stops` to `0..20` in `shutter-speed-nd-filter-calc` (`BUG-017`).
- `lib/tools/packs/global500/batch5b-doc-inter.ts`: Strictly sanitized hex colors and stripped event-handler/quote characters in `svg-placeholder-image-generator` (`BUG-024`).
- `lib/tools/packs/global500/batch7a-seo-social.ts`: Guarded malformed lines in `canonical-hreflang-tag-builder` and `htaccess-nginx-redirect-builder` (`BUG-025`..`BUG-028`).
- `components/tools/interactive-utility-workbench.tsx`: Fixed `GlassSelect` prop signature (`onChange` + `<option>` children).
