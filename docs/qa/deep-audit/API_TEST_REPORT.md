# API regression

The isolated final run passed seven authentication checks and nine API checks. The inventory lists 193 API route templates and their detected HTTP methods. Local integration evidence covers password registration, duplicate/conflict handling, sign-in, logout, the session endpoint, invalid request bodies, database-unavailable authentication, local search, PDF extraction, and the guest download quota. Versie exercises a local HTTP contract with controlled provider responses. [API inventory](WEBSITE_ROUTE_INVENTORY.json) · [API evidence](evidence/api-after.log) · [Authentication](evidence/auth-after.log) · [Versie](evidence/versie-browser.log)

The database-backed HTTP sign-off also passed dynamic redirects, role and banned-user checks, feature flags, FY configuration, AdSense settings, unsubscribe, business enquiries and the sitemap checks. [HTTP sign-off](evidence/http-signoff.log)

Partner, AI, mail, payment, upload-provider and other routes remain pending complete status, timeout, authorization and retry matrices.
