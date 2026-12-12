# ContentVerse — External API & Infrastructure Requirements

## 1. Existing Configured Integrations

| Domain | Current Provider / Implementation | Fallback / Degradation | Cost Profile |
| --- | --- | --- | --- |
| **Gold & Silver** | 5paisa HTML + Yahoo Finance (`yahoo-finance2`) + MetalpriceAPI (`lib/goldverse/gold-price.ts`, `silver-price.ts`) | Separated indicative fallback + explicit `fetchedAt` / `isIndicative` badges | Free / existing API key |
| **Weather & AQI** | Open-Meteo Forecast & Air Quality API (`app/api/tools/weather`, `app/api/tools/aqi`) | Unavailable status message (never fabricated) | Free tier (non-commercial limits; verify commercial volume if scaled) |
| **Cricket / Sports** | Cricbuzz sync (`lib/sports/cricbuzz-client.ts`, `lib/sports/db-cache.ts`) | DB/Redis cached snapshot | Existing quota-managed |
| **Finance Stocks** | `yahoo-finance2` (`lib/finance/data.ts`) | Cached quote / unavailable notice | Free unofficial library |
| **Movies / OTT** | TMDB (`lib/cineverse/`) | Cached metadata | Existing TMDB key |
| **AI Assistant / OCR** | Google Gemini REST (`lib/ai/gemini.ts`, `cv-ai-respond.ts`) | Graceful quota / missing-key notice | Pay-per-token; rate-limited per IP/user |
| **IFSC & Pincode** | Razorpay IFSC JSON / India Post (`app/api/tools/ifsc`, `pincode`) | Error state if upstream unreachable | Free public APIs |

---

## 2. Features Requiring New Authorized APIs or Worker Infrastructure (Blocked Until Approved)

| Feature | Requirement | Current Safe Behavior | Estimated Recurring Cost |
| --- | --- | --- | --- |
| **Live Indian Railways Seat Availability / Live PNR / Live Running** | Authorized IRCTC / RailYatri / RapidAPI commercial key | Official NTES / IRCTC portal links + static station/coach references; never fabricates live seat/PNR status | ₹2,000–₹15,000/mo depending on volume |
| **Live NHAI FASTag Toll Rates** | Authorized NHAI / Mappls toll API | Distance-based estimate clearly labeled as indicative + official NHAI/TIS portal links | Commercial API pricing |
| **Faithful PDF ↔ Word / Excel / PowerPoint / HTML-to-PDF** | Sandboxed LibreOffice + Headless Chromium worker container | Explicitly omitted with clear format limitation disclosure | ₹1,500–₹4,500/mo isolated worker VPS |
| **Live Mobile Recharge Plan Scraping** | Authorized telecom aggregator API | Official operator portal links + plan value-per-day calculator | Aggregator commercial pricing |
| **Production BIS HUID Live Verification** | Official BIS Care API authorization | Official BIS Care portal instructions + rate-limited mock/verification path | Government/partner access |
