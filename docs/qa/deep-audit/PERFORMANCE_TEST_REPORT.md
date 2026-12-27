# Performance and resources

The 5,035 local catalog exact-name searches took 10.9 ms median and 12.4 ms p95 in sequential Node runs. Local route TTFB is summarized in the QA progress data. The public SEO assertions include read-only TTFB for their limited cohort. The market test exercises a cold start and a stalled upstream in the local preview. [Search samples](SEARCH_DISCOVERY.jsonl) · [Route metrics](QA_PROGRESS.json) · [Public measurements](evidence/public-seo.jsonl) · [Market retest](evidence/market-timeout.log)

A 390 px local Chromium sample measured LCP of 0.53 seconds for the homepage, 1.84 seconds for the age calculator, and 0.55 seconds for 20 KB image compression. The sample used a fresh browser page per route and blocked external traffic. [Browser performance samples](evidence/browser-performance.jsonl)

No field Core Web Vitals, calibrated INP, sustained CPU, heap profile, or production capacity guarantee is available from this run.
