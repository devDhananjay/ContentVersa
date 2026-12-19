# ContentVerse 90-day execution roadmap

**Goal.** Help people find the right tool, get a usable result on mobile and return when they have a related task. Grow through task-specific landing pages and measure revenue alongside successful usage.

This roadmap covers the 227 destinations across 11 categories in the current catalog. It combines the [live UX audit](CONTENTVERSE_TOOL_UX_AUDIT.md), [audience research](CONTENTVERSE_AUDIENCE_RESEARCH.md) and [campaign links](CONTENTVERSE_AUDIENCE_ROADMAP.md#ready-to-use-first-links). Day 1 begins with the pilot release. The day ranges and sample sizes are operating targets, with no implied traffic or revenue forecast.

## Current status

| Status | What is covered |
| --- | --- |
| Live, last verified | Hindi and English homepage shortcuts, a full categorized catalog, live catalog search, sitemap entries, and seller demo events distinct from uploaded CSVs. |
| Same-day production release | Revision `9969418ed` deployed on 18 December 2026. It includes direction-aware search, compact photo presets, safer PDF downloads, valid calculator completion, deferred PDF library loading, serialized event writes, admin tool event counts and Web Vitals instrumentation. |
| Catalog coverage verified | Production checks before and after release covered all 227 catalog destinations in English and Hindi. All 454 returned HTTP 200 with a heading and canonical on each run. Mobile-size Chromium and WebKit exercised representative search, photo, PDF, attendance, seller sample and exam journeys. Broader per-tool fixture checks remain open. |
| Campaign preparation | Nine tagged destinations checked and first campaign copy ready in the audience roadmap. |
| Pending evidence and deeper rollout | GA4 configuration is present in production HTML. Property reporting, partner distribution, audience and revenue outcomes, deeper tool-by-tool output tests, broader Hindi localization and field performance baselines remain open. |

## Five priority verticals

The growth release puts DocumentVerse, ExamVerse, BusinessVerse, SalaryVerse and GoldVerse on the English and Hindi homepages in that order. Each hub has a direct task shortcut and a guide. The seven English guide section pages use one canonical URL each. Their Hindi URLs still serve the English content for visitors and are omitted from the sitemap.

| Vertical | First organic landing | Relevant distribution | Measure |
| --- | --- | --- | --- |
| DocumentVerse | [Fix a rejected PDF](/guides/jobs/fix-pdf-rejected-by-online-form) | Form centres and college admissions help desks | Valid PDF downloads |
| ExamVerse | [Prepare an exam signature](/guides/jobs/how-to-prepare-signature-for-ssc-application) | Coaching resource pages and exam communities | Exam document outputs |
| BusinessVerse | [Reconcile a marketplace settlement](/guides/money/reconcile-marketplace-settlement-csv) | Seller educators and marketplace accountant resource pages | Real CSV audit exports and assisted audit requests |
| SalaryVerse | [Understand take-home salary](/guides/money/how-to-calculate-in-hand-salary-india) | Career resource pages and placement cells | Valid CTC calculations |
| GoldVerse | [Compare jeweller quotes](/guides/money/compare-jeweller-quotes-by-line-item) | Jewellery buying resource pages and consumer education publishers | Quote comparisons and jewellery sponsorship enquiries |

For editorial outreach, offer a guide that solves a task the audience already has. For example, an admissions help desk can share the rejected-PDF checklist with applicants who encounter upload errors. A seller educator can share the settlement guide and use a synthetic CSV during a walkthrough. Ask for an editorial link where the resource fits. Use UTM links where a partner agrees to measurable distribution.

The Advertise page accepts requests for ExamVerse, seller workflow and GoldVerse sponsorships, plus affiliate proposals. BusinessVerse links to a quoted, assisted payout audit pilot. The admin enquiry inbox stores the selected offer and brief. The monetization dashboard counts persisted requests by offer. Track paid commitments and affiliate revenue once agreements are approved and transactions settle.

## Delivery plan

| Window | Product and engineering | Acquisition and business | Exit check |
| --- | --- | --- | --- |
| Days 1–7 · Pilot release | Ship the local sprint changes. Retest Search → 20 KB Photo → usable JPEG, PDF target miss → explicit fallback, Attendance invalid → valid result, Hindi Exam Desk, and Seller Payout demo → audit CSV. Verify direct URLs and mobile behavior after deployment. | Record baseline landing pages, sources, device and country in Search Console and GA4 when access is available. Verify events before using them to judge performance. | Search returns the intended format direction. A 20 KB photo output passes the actual byte limit. A PDF outside the selected limit requires an explicit download. Invalid calculator input produces a validation outcome. Demo and real seller inputs can be reported separately. |
| Days 8–30 · Applications, documents and study | Cover **70 catalog destinations** in Documents, Images and Education. Roll out a visible first action, clear limits, localized error messages and one useful follow-up. Pilot Hindi PDF localization. Profile the homepage and task pages on cold mobile loads and address the largest verified cost. | Run the first Hindi/Hinglish task demos with tagged links. Pilot three coaching or form-centre partners, one college partner and five guided seller audits in parallel. Proposed milestone is 100 unique document users with usable outputs. | Each destination has a QA row and status. The first campaign destinations pass mobile, output and tracking checks. Review actual search-to-tool and tool completion counts. |
| Days 31–60 · Repeat workflows and seller fit | Cover **103 catalog destinations** in Business, Finance, Writing, Developer and SEO. Standardize sample inputs, reset and export actions, result states, and recoverable errors. Add Hindi copy to proven demand pages and improve event aggregation in staging with a concurrency test. | Pilot seller repeat audits, one campus or Hindi-language partner campaign, two creator demos and a small UAE document pilot. Explore a paid, fixed-scope seller offer once repeat use is observed. | Seek at least three seller repeat audits and one paid commitment before expanding seller features. Validate reports against real tool events and separate demo sessions from real seller sessions. |
| Days 61–90 · Everyday utility and global tests | Cover **54 catalog destinations** in India, Travel & maps and Daily. Verify source freshness, mobile fallback, language quality and safe retry behavior. Review unresolved issues and retest the earlier families where users still drop off. | Test English document tools in the Philippines if the UAE pilot is measurable. Review existing organic demand from the UK, Canada and US. Choose the next regional language or Saudi Arabia test based on observed demand and support capacity. | Every catalog destination has a status and an owner. Scale channels that drive completed tasks and repeat use. Use raw counts and treat small cohorts as directional. |

## Coverage by category

Counts below come from the unified catalog. The scope includes media and social destinations categorized under Daily. Complete the baseline quality pass on every entry, then prioritize deeper redesigns using observed failure, demand and repeat use. The pilot can include a few routes before their full category window.

| Category | Routes | First workflows | Quality focus and useful result |
| --- | ---: | --- | --- |
| Documents | 21 | PDF Compress, Merge PDF, Exam Documents | Validate file limits and readable exports. Preserve page order and selectable text where the feature promises it. Verify the official notice for a current exam cycle. |
| Images | 36 | Compress to 20 KB, Resize Signature, PNG to JPG | Respect direction, dimensions and byte targets. Provide individual batch status, usable download and invalid-file retry. |
| Education | 13 | Attendance, CGPA, ExamVerse | Validate numeric bounds and known-case calculations. Track a valid calculation or finished practice session. |
| Business | 23 | Seller Payout, GST Invoice, Profit Margin | Compare supported settlement formats against fixtures. Measure actual audit or invoice exports, repeat settlements and qualified leads. |
| Finance | 56 | EMI, SIP, CTC, Gold calculators | Use date-appropriate rules and visible assumptions. Verify boundary calculations and label estimates clearly. Track useful results and exports. |
| Writing | 12 | BhashaVerse, Kruti Dev, Text Cleanup | Verify language and Unicode handling, undo or reset, and working copy or export. |
| Developer | 7 | JSON Tools, Encoding and Hash Tools | Keep example inputs small, errors actionable and copy destinations obvious. Verify valid input, malformed input and recovery. |
| SEO | 5 | UTM Builder, SERP Preview, Robots/Sitemap Generator | Test existing query parameters and encoding. Check preview text and the output that users copy or download. |
| India | 16 | Government tools, public records and YojanaVerse | Surface the official source or destination and last-verified data where applicable. Check fallback when the source is unavailable. |
| Travel & maps | 11 | PIN lookup, Nearby Places, travel planning | Support denied location permission with manual input where possible. Verify clear errors, territory coverage and official links. |
| Daily | 27 | Weather, daily tools, social/media utilities | Verify timezone-sensitive outputs, readable empty states and useful download, copy or return actions. |
| **Total** | **227** | | |

## What counts as a completed tool review

Keep one QA record per canonical catalog destination. Suggested fields are `path`, `category`, `owner`, `supported locales`, `fixture`, `expected output`, `event ID`, `test date`, `status`, and `next action`. Use **Pass**, **Fix needed** or **Blocked by dependency**. Keep route-level and tool-family failures visible in the rollout.

1. **Discovery.** The tool opens from catalog search or category browsing. Intent matches the page, including conversion direction. The indexable locale has consistent canonical and sitemap signals. Track the top recurring zero-result patterns without collecting raw visitor search text in product events.
2. **Mobile.** On a 390 × 844 viewport, the first useful control is easy to find and operate. Check smaller screens, keyboard navigation, labels, focus and loading or result feedback. Smoke-test key flows in Chromium and WebKit, then validate on representative physical devices where available.
3. **Correctness.** Run one valid fixture, one boundary case and one invalid or unavailable state. Verify a usable output and recovery without a full refresh when recovery is possible. For files, inspect bytes, dimensions, page count or readability as appropriate.
4. **Localization.** Review the heading, form, errors, instructions and result together. Localize the tool workflow before treating the alternate URL as its own search landing page.
5. **Measurement.** Use a stable route ID. Verify the event on a valid result, keep errors and manual output actions separate, and exclude local demos from production reporting. Keep user inputs and file contents out of telemetry.
6. **Release.** Run targeted lint, type checks, relevant tests and the production build. Verify affected live routes, required assets, metadata and a representative output. Compare first-party data with the previous comparable window. If a release breaks a promoted flow and a quick correction is unavailable, roll back using the known good release.

## Acquisition and monetization

| Audience | First landing | Distribution | Useful outcome |
| --- | --- | --- | --- |
| Exam and job applicants | Hindi 20 KB Photo or Exam Documents | Hindi Shorts, coaching partners and search guides tied to current notices | Usable download and official apply click as separate actions |
| Students | Attendance or typing practice | College and coaching partner demos | Valid result or finished practice session, then D7 use |
| India and overseas document users | Targeted PDF or image task | Search and opt-in UAE community demos, then an English Philippines test | Valid output delivered under the selected limit |
| Marketplace sellers | Seller Payout Check | Seller educators and accountant partners | Actual audit export, next-settlement reuse and paid commitments |
| Creators and technical users | Campaign Link Builder, text or developer tool | Small creator demo and query-specific guide | Copied link or result, valid export and repeat use |
| Households, regional language users and readers | One relevant scheme, calculator, Hindi task or guide | Source-backed content, opt-in distribution and community partners | Valid calculation, official outbound click, copied text or a returning reader |

Start with organic referrals and existing tagged campaign URLs. Track labour, infrastructure and campaign costs alongside revenue. For document flows, observe ad revenue per completed session while checking that ads leave the workbench and result easy to use. For seller flows, count paid pilots and repeats before investing in additional automation. Keep a small India and overseas comparison by task, device and language. Use favorable completion and repeat usage before expanding spend.

## Weekly dashboard and decision rules

| Measure | Definition | How to use it |
| --- | --- | --- |
| Discovery | Organic clicks from Search Console and qualified landing sessions from GA4, by page, channel, language and country | Identify which campaigns bring people to the correct tool. |
| Findability | Result-click sessions ÷ search sessions. Also track zero-result search rate | Fix poor ranking and common missing terms before making more landing pages. |
| Activation | Unique users with a valid result ÷ unique users who started the same tool | Compare within comparable cohorts. Review invalid files, validation errors and limit misses separately. |
| Useful output and time | Successful downloads or copies when required. Measure median and p75 time from start to first useful result | Find slow or confusing steps on the highest-use tools. |
| Repeat use | Second valid task among eligible D7 cohorts, or next settlement for sellers | Distinguish repeat value from a single deadline-driven visit. |
| Revenue | Ad revenue on relevant sessions, paid seller commitments and revenue, with acquisition and support cost | Scale routes with repeat value and sustainable costs. |
| Performance | Mobile field LCP, INP and CLS where available, plus repeatable lab snapshots | Compare the same route, device and conditions after changes. |

Start with the last 90 days of first-party data when available, and compare the latest 28 days with the preceding 28. Annotate exam windows and campaign starts. Cohorts below 100 landings or 30 starts are directional. Compare raw counts as well as rates. Page status and local event delivery have been tested on pilot workflows. Live analytics property validation and actual audience and revenue baselines are still pending.

## Roles and next action

Engineering owns release and tool fixes. QA owns fixtures and mobile coverage. Growth owns tagged partner and search experiments. Analytics owns the event map and dashboard. In a small team, one person can cover several roles. Record who owns the next action in each QA row.

**Immediate milestone after the verified pilot release: establish the live funnel and launch the prepared campaigns.** Use the first week of comparable results to reprioritize the next tools within the planned category windows. The pre-launch server baseline covered four recorded day buckets in the previous 14 days. It showed one recorded completion and two searches with results. These event counts are too small for a conversion baseline.
