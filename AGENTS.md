# ContentVerse

Use [the production deploy guide](GEMINI.md) when releasing the site. Run `npm run build:server` from the current source before uploading `build/`. Generated releases are kept out of Git.

The shared ad layout and public AdSense configuration are tracked in Git. Keep the five tool placements, narrow-screen fallbacks, and admin exclusions when changing tool templates. After deploying, run the public release check in the deploy guide and verify the tool ad layout with `scripts/tests/ads-placement-browser.cjs`.
