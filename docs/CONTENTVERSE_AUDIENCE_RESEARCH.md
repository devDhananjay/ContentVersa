# ContentVerse audience research and 90-day acquisition plan

Public site and repository reviewed on 18 December 2026.

## Who to acquire first

**Start with Indian exam and government-job applicants who are trying to upload a photo, signature or PDF.** They have an immediate task, their searches can name that task, and ContentVerse already has English and Hindi entry pages. Lead with **check the current notice, prepare the file on your device, and verify the download**. Follow a successful download with the relevant next action such as typing practice, eligibility or a deadline reminder.

**Run a smaller revenue pilot for marketplace sellers and accountants.** Begin with Meesho and Amazon India sellers who manually compare settlement exports. Help them complete a CSV audit and check whether they come back for the next payout.

**First international test: Indian diaspora in the UAE.** Reuse general PDF and image tools for document upload. Test Saudi Arabia next if the UAE workflow performs. Run a small independent English utility test in the Philippines to see whether demand extends beyond the diaspora. Watch existing organic traffic from the UK, Canada and US for comparable tasks before investing there.

## Market size

| Indicator | Published figure | How to use it |
| --- | --- | --- |
| India population | About 148 crore, UN mid-2026 projection | Population context. [UN World Population Prospects](https://population.un.org/wpp/) · [2026 projection table](https://worldpopulationreview.com/countries/india-population) |
| India active internet users | About 95–96 crore in 2025, including 54.8 crore in rural India | Test mobile first. Run separate Hindi/Hinglish and English tests. Rural usage alone gives no estimate of language or tool demand. [IAMAI summary](https://www.iamai.in/knowledge-centre/internet-in-india-2024-kantar-iamai) · [2025 survey coverage](https://www.business-standard.com/amp/industry/news/indian-internet-user-base-crosses-950-million-in-2025-iamai-report-126012901048_1.html) |
| Global internet users | 630 crore in 2026, 76% of world population | Global context, inclusive of India. [ITU Facts and Figures 2026](https://www.itu.int/itu-d/reports/statistics/2026/10/13/ff26-internet-use/) |
| Indian higher-education enrolments | 4.46 crore in 2022–23, provisional | Context for adjacent student workflows. Exam applicants overlap with students and include people outside higher education. [Ministry of Education figures](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2219936&lang=1&reg=3) |
| Indian MSME registrations | Over 10 crore via Udyam and Udyam Assist by 30 October 2026 | Broad business context. The pilot audience consists of sellers with a compatible export and a recurring reconciliation problem. [Ministry of MSME](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2341216&lang=2&reg=3) |
| Overseas Indians | 3.44 crore in January 2025, including around 39 lakh in the UAE and 27.5 lakh in Saudi Arabia | A basis for testing the UAE first. MEA counts NRIs and people of Indian origin across all ages and use cases. [MEA country table](https://www.mea.gov.in/Images/CPV/1508-12-02-2026-en.pdf#page=1) |

The actual addressable audience is people with a matching task, supported device and usable language. Estimate reachable demand from search queries and partner referrals, then measure successful first outputs. The published figures overlap. Private traffic and conversion data were unavailable for this review.

## Product and live site findings

| Verified observation | Acquisition implication |
| --- | --- |
| English and Hindi homepages returned HTTP 200 and declared reciprocal language alternates. The title leads with guides, explainers and stories. The homepage source places a partner placement above the tool showcase and also serves reels, news and editorial modules. | Send each campaign to the matching workbench. Give direct homepage visitors a visible entry to exam documents, PDF and business tools. [English homepage](https://contentverse.co.in/) · [Hindi homepage](https://contentverse.co.in/hi) |
| Exam Documents and the 20 KB image tool returned 200 in both languages. Both pairs had self-canonicals, reciprocal language alternates and entries for both languages in the 255-entry tools sitemap. | These are the first bilingual acquisition pages. Verify output with sample files on Android. [Exam Documents](https://contentverse.co.in/tools/docverse/exam-documents) · [Hindi 20 KB tool](https://contentverse.co.in/hi/tools/docverse/compress-image-20kb) · [Tools sitemap](https://contentverse.co.in/tools-sitemap.xml) |
| PDF Compress and Seller Payout Check returned 200 at their English and Hindi paths. Sampled Hindi pages each used an English canonical and English H1, with no hreflang. | Use the existing bilingual DocVerse pages for the first Hindi search campaigns. Review translated workbenches and funnel copy before giving PDF and payout pages their own Hindi search targets. Use self-canonicals and reciprocal hreflang for genuinely localized pages. [Hindi PDF page](https://contentverse.co.in/hi/tools/compress-pdf) · [Hindi payout page](https://contentverse.co.in/hi/tools/business/marketplace-seller-payout) · [Google localization guidance](https://developers.google.com/search/docs/specialty/international/localized-versions) |
| Uncompressed homepage HTML was around 754 KB in English and 774 KB in Hindi. The English 20 KB tool response was around 206 KB. These measurements cover the HTML body. | Deep-link to the tool and verify actual workbench usability on modest Android devices. Collect field Core Web Vitals where available. [Google Core Web Vitals guidance](https://developers.google.com/search/docs/appearance/core-web-vitals) |
| The repository gives exam presets a source, verification date and expiry. Its two bundled defaults list 22 December 2026 as their expiry, and production can read additional database presets. The exam desk supports official application links, calendar export and live-photo instructions. | Confirm the active cycle and current official notice before promoting it. For example, SSC CGL 2026 used a live photo flow and a separate signature upload. Use the evergreen signature or document tool between cycles. [SSC CGL 2026 notice, section 9](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf#page=18) |
| Seller Payout Check and Invoice Generator returned 200 in English. The seller client in the repository parses CSVs in the browser, exports an audit and includes an enquiry action. | Demo with synthetic data. Verify successful export and the production enquiry event before running a measured pilot. [Seller Payout Check](https://contentverse.co.in/tools/business/marketplace-seller-payout) · [Invoice Generator](https://contentverse.co.in/tools/business/invoice-generator) |

Public checks covered HTML responses, status, canonical, hreflang, robots and sitemap files. Search Console is required to verify actual index coverage. Source review included app/page.tsx, app/tools/docverse/exam-preparation.tsx, lib/tools/exam-preset.ts, components/business/seller-payout-check.tsx and lib/analytics/tool-events.ts. Browser interactions were outside the verification performed. The local growth suite reached a PDF.js error, “bad XRef entry”, leaving the full suite unverified.

## Segment and competitor comparison

| Priority | Audience and trigger | Offer and retention | Existing competition |
| --- | --- | --- | --- |
| 1. Exam and job applicants | Mobile users with a blocked upload, an eligibility question or a typing test ahead. Coaching admins, campus help desks and form-filling centres can refer users at the moment of need. | Current official requirements, explicit KB/pixel/format checks and a downloadable file. Use optional reminders and relevant practice tools for repeat visits. | SarkariDoc, FormMate and FileKB already have exam presets and KB resizing. Prove the full workflow from current notice to usable output to next task. [SarkariDoc](https://sarkaridoc.com/) · [FormMate](https://formmate.in/) · [FileKB](https://filekb.com/) |
| 2. Marketplace sellers | Small teams comparing payout exports with orders, fees and returns. Begin with teams that use spreadsheets every settlement cycle. | Browser-based sample and audit export. Measure ease of the first audit, repeat use and willingness to pay. | Amazon offers payment reports. EasyEcom sells deeper reconciliation and claims workflows. Ecommatrics has a low published entry price. [Amazon payments](https://sellercentral.amazon.in/help/hub/reference/external/G200801160?locale=en_IN) · [EasyEcom](https://www.easyecom.io/payment-reconciliation) · [Ecommatrics](https://ecommatrics.com/amazon-reconciliation/) |
| 3. Students and office workers | People with a specific file-size cap or document-format requirement, in India or abroad. | Start with a concrete PDF or image task and an example. Follow a usable download with a relevant document action. | iLovePDF already handles generic compression, conversion and merging. Test specific file limits and workflows where ContentVerse can show a clear result. [iLovePDF](https://www.ilovepdf.com/compress_pdf) |
| 4. Freelancers and small services businesses | Occasional invoicing and quotations. | Test through existing seller/accountant relationships and track whether people make a second document. | Zoho Books covers invoicing and accounting. [Zoho Books India](https://www.zoho.com/in/books/) |
| Channel partners | Exam educators, Hindi technology creators, campus groups and seller trainers. | Give each partner a working demo, a tagged link and aggregate completion counts once measurement is verified. | YouTube reports over 70 crore monthly logged-in Shorts viewers in India in 2026. Test conversions independently. [YouTube Brandcast 2026](https://blog.google/intl/en-in/brandcast-2026-welcome-to-the-new-era-of-youtube/) |

Use editorial content that helps users complete or understand a task. General news, entertainment and broad creator acquisition can wait until their repeat usage is proven. Reuters Institute found YouTube and WhatsApp strong for news in its mainly English-speaking Indian online sample. That supports exploring those distribution channels, with a separate tool conversion test. [Reuters Institute India launch findings](https://reutersinstitute.politics.ox.ac.uk/news/alarm-bells-are-ringing-my-brain-our-digital-news-report-india-launch-panel-low-trust-and)

Start partner recruitment in Delhi NCR and with Hindi-speaking coaching or form centres in Uttar Pradesh and Rajasthan. Pick the three sites with the clearest verified applicant need and willingness to demonstrate the tool. This is a practical starting geography for bilingual assets. Use state-level demand signals and partner results to revise it.

## First campaigns

These are keyword hypotheses. Validate query mix in Search Console and seasonality in Google Trends. Trends uses a relative 0–100 scale. Create a new indexed landing page when it solves a distinct task or covers a genuinely different official requirement. [GSC reporting](https://support.google.com/webmasters/answer/10268906?hl=en) · [Google Trends methodology](https://support.google.com/trends/answer/4365533?hl=en) · [Google Search spam policies](https://developers.google.com/search/docs/essentials/spam-policies)

| Campaign | Search language to test | Destination and distribution | Conversion |
| --- | --- | --- | --- |
| Photo file limit | “photo 20kb kaise kare”, “फोटो 20 KB कैसे करें”, “compress image to 20 kb JPG” | Hindi YouTube Short and EN/HI search. [Hindi 20 KB tool](https://contentverse.co.in/hi/tools/docverse/compress-image-20kb) | In-range output and download |
| Exam signature | “signature resize 10 to 20 kb”, “signature ka size kaise kam kare”, current cycle if verified | Coaching walkthrough and search. [Signature tool](https://contentverse.co.in/tools/docverse/resize-signature) | Output meets the task's dimensions, size and format |
| Application documents | “exam form photo signature pdf”, “application document upload error” | Jobs Hub links and coaching/admin-approved groups. [Hindi exam desk](https://contentverse.co.in/hi/tools/docverse/exam-documents) | Usable file, then reminder or official apply click |
| PDF file limit | “compress PDF under 200 KB”, “reduce PDF for application upload” | Organic search and UAE community demo. [PDF Compress](https://contentverse.co.in/tools/compress-pdf) | Readable download within the selected cap |
| Seller settlement | “Meesho payout vs expected”, “Amazon settlement CSV checker”, “returns deduction audit” | Seller educators and accountant partners. [Seller Payout Check](https://contentverse.co.in/tools/business/marketplace-seller-payout) | Audit export, later repeat audit or paid commitment |

### Launch copy

- **20-second Short.** “Form ki file limit 20 KB hai? Pehle notice mein dimensions aur format dekho. ContentVerse pe sample photo select karo, output size aur preview check karo, phir download karo.” Film with a synthetic sample. Put the matching link in the description or associated campaign post.
- **Coaching partner message.** “Aapke students ko form upload mein photo ya signature size ki problem aati hai? ContentVerse ka Hindi tool sample file par 30 seconds mein demonstrate kar sakte hain. Aapke batch ke liye ek tagged link share karenge.”
- **Seller pilot message.** “How do you check your last marketplace payout? We can start with a sample settlement CSV and show the deductions, returns and export. If it saves time, we can compare it with your spreadsheet at the next settlement.”
- **UAE community post.** “If an application portal gives you a PDF size limit, choose that limit, preview your file and download it here.” Show a synthetic sample and share the general PDF compressor.

Tag external links. Use the same campaign name across channels and a non-personal partner or creative code for the content field. Use untagged internal links to preserve acquisition attribution. [Tagged Hindi launch URL](https://contentverse.co.in/hi/tools/docverse/compress-image-20kb?utm_source=youtube&utm_medium=organic_social&utm_campaign=in_exam_docs&utm_content=photo20kb_demo01)

## 90-day rollout

| Stage | Work | Decision |
| --- | --- | --- |
| Days 1–14 | Obtain a first-party baseline when access is available. Verify three exam tasks and one seller audit on mobile with sample files. Interview 8 applicants, 3 operators or coaching admins and 5 sellers/accountants about their most recent task. Prepare 4 Shorts and 2 partner demos. | Launch flows with a reliable output and a clearly described user need. |
| Days 15–30 | Run 8 Hindi/Hinglish or English Shorts overall, 3 coaching/form-centre partner tests and 5 guided seller audits. Connect current-cycle guides to matching tools. Test one relevant action after each successful download. | Compare qualified visits, starts, outputs and referral completions. Aim for 100 unique successful document users and 5 guided audits as first operating goals. |
| Days 31–60 | Repeat distribution that produces usable outputs. Fix observed mobile friction. Run a small UAE partner test. Ask seller users to bring a second settlement and offer a fixed-scope paid repeat-audit pilot. | Seek 3 seller repeat audits and 1 paid commitment before expanding the seller feature set. Choose a third Indian language only after checking actual query mix, partner demand and source-review capacity. |
| Days 61–90 | Expand the winning India combination. Compare the UAE cohort and a small English utility trial in the Philippines with India on acquisition, activation and return. | Expand where completions, repeat usage and partner costs hold up. Use UAE data to decide whether to run Saudi Arabia next. [Philippines digital market context](https://datareportal.com/reports/digital-2027-philippines) |

A planning scenario of 1,000 qualified landing users × 35% who start × 65% of starters who succeed gives around **228 activated users**. A lower case of 300 × 30% × 60% gives 54. Estimate each channel from its own inputs, such as search impressions × click rate, partner referrals per placement, or video impressions × landing click rate. Deduplicate visitors where attribution permits. Replace assumptions with measured channel data. Treat segments below 100 qualified users or 30 attempts as directional and report raw counts alongside rates.

## Measurement and evidence gaps

**Primary metric: unique users completing a useful task in the last seven days.** Slice by landing tool, country, language and acquisition channel. Count valid in-range outputs and valid seller audits. Measure successful downloads separately where the file needs to be exported for use.

- **Discovery.** GSC non-brand impressions and clicks by page, query, country and device. GA4 sessions by landing page and source. Partner video views are reach data.
- **Activation.** Unique users starting divided by qualified landing users, then unique successful users divided by unique starters. Track invalid files, attempts outside size targets and abandonment as diagnostics.
- **Return.** A second useful task in days 1–7 and 1–30 for cohorts with complete observation windows. Judge seller repeat use at the next settlement and exam repeat use within the relevant cycle.
- **Revenue.** Qualified seller leads, repeat audits, actual paid commitments and campaign or labour cost per paying seller.

The repo emits both sets of event names, including tool_start / tool_success and tool_started / tool_completed. Map the actual events by landing route, check for overlapping calls, and verify the success condition. Sellers can generate a valid audit, while document tools can export a file that misses the size target. Daily server metrics count events. Consent-based GA4 cohorts are needed for user-level repeat rates. Keep file names, file contents, settlement rows and personal details out of acquisition tracking.

When first-party property data is available, use 90 days of GSC query/page/country/device data and GA4 landing/source/device/country/tool event data. Compare the latest 28 days against the preceding 28 and annotate exam dates. This validates segment and country priorities, current traffic, channel costs and 90-day targets.
