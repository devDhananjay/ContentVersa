# ContentVerse

Use [the production deploy guide](GEMINI.md) when releasing the site. Run `npm run build:server` from the current source before uploading `build/`. Generated releases are kept out of Git.

The shared ad layout and public AdSense configuration are tracked in Git. Keep the five tool placements, narrow-screen fallbacks, and admin exclusions when changing tool templates. Release packaging verifies ad placement before replacing the previous bundle. After deploying, run both public release checks in the deploy guide.
