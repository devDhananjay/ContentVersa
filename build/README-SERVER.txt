ContentVerse — standalone server bundle

Upload the complete build directory together. Configure environment variables outside the release.
Use NODE_ENV=production node server.js from inside build (default port 3000).
After restart, run scripts/ensure-nginx-static-access.sh and the public release check.
HTML 200 is not enough: CSS and JS must also return 200.

Requires Node.js 22.15 or later.
