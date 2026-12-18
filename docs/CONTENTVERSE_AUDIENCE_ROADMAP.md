# ContentVerse audience roadmap

Started 18 December 2026. Market evidence and product audit are in [Audience research](CONTENTVERSE_AUDIENCE_RESEARCH.md).

The English and Hindi homepages and Tools directories give each audience a direct route into an existing tool or content hub. The homepage places the shortcuts below the hero. Send acquisition traffic straight to the task it came for. Start every audience track with a small, measurable test, then scale channels according to completed tasks, repeat use and cost.

The homepage and Tools directory also link to the full catalog at `/tools/all` and `/hi/tools/all`. The index renders the available catalog by category as direct links, includes separate links to the tool hubs and appears in the tools sitemap. Continue to send campaigns to task-specific pages and use the full catalog as the browse destination.

## Audience tracks

| Audience | First offer | First acquisition test | Outcome to measure | Start window |
| --- | --- | --- | --- | --- |
| Exam and government-job applicants | Exam Document Desk, signature resize, 20 KB photo, official job links | Hindi/Hinglish Shorts, English and Hindi search, three coaching or form-centre partners | Valid file download. Track official apply clicks and opt-in reminders separately | Weeks 1–2 |
| Students and learners | Attendance and grade tools, typing practice, ExamVerse | One college club, one coaching partner and one query cluster tied to attendance or grades | Completed calculation or practice session. Repeat use within seven days | Weeks 2–4 |
| India and international document users | PDF size limits and image uploads | India task-specific search and opt-in UAE community demos, followed by a small Philippines English test | In-range output and download, measured by country and language | India weeks 1–2. UAE weeks 3–6. Philippines weeks 7–10 |
| Marketplace sellers, accountants and small firms | Settlement CSV audit and invoice export | Five guided Meesho or Amazon India seller audits, plus invoice demos with two accountants | Valid export, second settlement audit and paid pilot commitment | Weeks 1–4 |
| Creators, freelancers and marketers | Media tools and campaign link builder | Two creators demonstrate one export or one reusable campaign link each | Completed media export or copied campaign link, then repeat use | Weeks 3–5 |
| Households and working professionals | Money calculators and eligible government-scheme discovery | One source-backed guide linked to its associated calculator and one current scheme guide linked to its official portal | Completed calculation or outbound official scheme click | Weeks 4–6 |
| Hindi and regional-language users | BhashaVerse and text tools | Demonstrations with typing instructors and Hindi publishers. Pick the next language using first-party query data and partner coverage | Copied or downloaded text, then repeat language-tool use | Hindi weeks 2–4. Next language weeks 8–12 if validated |
| News and guide readers | Latest news, explainers and task guides | Source-backed explainers, opt-in newsletter or partner distribution tied to an existing topic | Confirmed subscriber or a second qualified reading session within seven days | Weeks 4–8 |

## Delivery phases

| Phase | Implement and run | Advance when |
| --- | --- | --- |
| Days 1–14 | **Started in the repository.** Add English/Hindi shortcuts to the homepage and Tools directory, exam document handoffs and seller demo attribution. Establish the GSC and GA4 baseline. Test the exam and seller flows using sample files, and prepare two education demos and the tagged campaign links below. | Every promoted target loads and each campaign has a measured successful output or qualified action. Verify the analytics event in the deployed property's DebugView before judging campaign counts. |
| Days 15–30 | Launch the first partner and search experiments. Use existing exam presets only after checking the official notice and cycle. Add a useful next action after verified output where the workbench supports it. Review Hindi PDF and seller content, forms and metadata before creating independent Hindi search campaigns. | Initial operating goals are 100 unique successful document users, five guided seller audits and first measurable organic or partner traffic for education, language and creator tools. |
| Days 31–60 | Run the UAE English/Hindi document pilot and the creator, household and readership experiments. Build weekly acquisition reporting by page, channel, language and country. Fix the highest observed drop-off. Ask pilot sellers to repeat at the next settlement. | At least three seller pilots repeat and one makes a paid commitment before bundling seller features. Use task completion and qualitative feedback to select the next document market. |
| Days 61–90 | Run a Philippines English document test. Compare UAE, Philippines and India. Test Saudi Arabia next if UAE shows repeatable demand. Review organic cohorts from the UK, Canada and US before assigning spend. Expand the best-performing India channel and prepare one additional Indian language based on evidence. | Require useful outcomes and sustainable acquisition effort. Read cohorts with fewer than 100 landing users or 30 starts as directional, using raw counts alongside rates. |

For further geographic expansion, group offers by portability. PDF, image, media and text tools can be tested with localized examples across countries. Exam, scheme, finance and seller content need country-specific inputs or supported formats. Keep an international backlog by country, language, proven task, local distribution partner and QA status. A new country campaign starts after an existing cohort shows repeatable demand and the target workflow is verified on the relevant device and locale.

## Ready-to-use first links

| Campaign | Shareable destination |
| --- | --- |
| Hindi 20 KB Short | [Hindi photo compressor](https://contentverse.co.in/hi/tools/docverse/compress-image-20kb?utm_source=youtube&utm_medium=organic_social&utm_campaign=in_exam_documents&utm_content=photo20kb_demo01) |
| Exam coaching partner | [Hindi exam document desk](https://contentverse.co.in/hi/tools/docverse/exam-documents?utm_source=coaching_partner&utm_medium=partner&utm_campaign=in_exam_documents&utm_content=partner01) |
| College partner | [Attendance calculator](https://contentverse.co.in/tools/education/attendance-calculator?utm_source=campus_partner&utm_medium=partner&utm_campaign=in_student_tools&utm_content=partner01) |
| Seller educator | [Seller payout check](https://contentverse.co.in/tools/business/marketplace-seller-payout?utm_source=seller_educator&utm_medium=partner&utm_campaign=in_seller_audit&utm_content=partner01) |
| UAE document demo | [PDF compression](https://contentverse.co.in/tools/compress-pdf?utm_source=uae_community&utm_medium=community&utm_campaign=ae_document_tools&utm_content=pdf_limit_demo01) |
| Creator walkthrough | [Campaign URL builder](https://contentverse.co.in/tools/seo/utm-builder?utm_source=creator_partner&utm_medium=partner&utm_campaign=creator_tools&utm_content=utm_demo01) |
| Household scheme guide | [Hindi government-scheme hub](https://contentverse.co.in/hi/yojanaverse?utm_source=community_partner&utm_medium=partner&utm_campaign=in_household_tools&utm_content=schemes01) |
| Hindi typing instructor | [Hindi language tools](https://contentverse.co.in/hi/bhashaverse?utm_source=typing_instructor&utm_medium=partner&utm_campaign=in_language_tools&utm_content=hindi_typing01) |
| Guides reader referral | [Practical guides](https://contentverse.co.in/guides?utm_source=editorial_partner&utm_medium=partner&utm_campaign=in_practical_guides&utm_content=guides01) |

Replace partner and creative codes with a different non-personal value for each placement. Keep the campaign tag stable. The [UTM builder](https://contentverse.co.in/tools/seo/utm-builder) can generate links for subsequent placements.

## Weekly measurement

**Primary outcome: unique people completing a useful task.** Report raw landing, start and success counts with the percentage at each stage. Use suitable success definitions from the audience table and compare matching time windows.

- **Discovery** uses GSC non-brand clicks and GA4 landing sessions by source, country and page language.
- **Homepage and Tools-directory routing** uses the GA4 event `audience_entry_clicked`. The event helper sends `module_hub` as the audience card ID and `tool_slug` as the destination path without the leading slash or locale prefix. Use the event's page context to identify the originating page and locale. Leave internal navigation untagged.
- **Activation** uses the actual success event for each workflow. Confirm successful, in-range output on file tools. Count key conversion events only after verifying payloads, and deduplicate per user within each measurement window.
- **Return** uses a second useful task during the following 7 or 30 days, or the next seller settlement where applicable. Record costs, guided audit time and actual paid commitments separately.
- **Baseline** uses the last 90 days of existing GSC and GA4 data once access is available. Compare the latest 28 days with the preceding 28 and annotate exam dates and campaign launches.
- **Seller activation** uses the `marketplace-seller-payout` tool events. For starts, outcomes and downloads, GA4 `format=csv` indicates a seller-provided upload. Values `meesho` and `amazon` indicate the respective built-in demo. Count the upload cohort towards seller activation, and track demos as a separate step. Daily server aggregates combine those events.

Tools-directory entry points, exam document handoffs and seller demo attribution are implemented in the repository. Local HTTP checks passed for both homepages, both Tools directories, the Hindi exam desk, and the selected seller routes. Both built-in seller samples produced audit exports in a local test. Production release, analytics property validation and campaign distribution follow the local implementation.
