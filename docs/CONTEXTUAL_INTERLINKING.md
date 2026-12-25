# ContentVerse contextual interlinking

## Why start with Trending

The 22 December 2026 production check found 48 tracked public views and 48 browsers for Trending in the trailing seven days. The same query returned 29 views for articles and 9 for the News Desk. Trending was the largest tracked entry point in that sample. Tracking started recently, so use these counts as a baseline for the rollout.

Sample topics included Premier League football, a Vedanta Aluminium buyback, Vande Bharat, and APSRTC. They lead to different reader needs, such as live scores, market context, or train status.

Google recommends crawlable HTML links with descriptive anchor text and in-context links to resources that help readers. The feature uses ordinary internal anchors at the point where readers can act on a topic. [Google Search Central on crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) · [Google Search Central on people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)

## Surfaces in this release

| Surface | Placement and context |
| --- | --- |
| Trending story | Up to three suggestions after the briefing. Match the headline, a trusted lane when available, and related headlines. |
| Trending category | Up to two suggestions in a populated lane. Match its category or corroborating headlines from the lane. |
| News Desk | Up to two suggestions for an active category with results. Category links from the modules can open that filter directly. Topical classification supplements the publisher feed, so business, sports and entertainment stories from general feeds still appear in the matching filters. |
| Published article | A topic-specific block after the article. News uses the title, excerpt, editorial category and source feed when available. Any article without a topic match shows the Popular tools fallback. |
| Finance, Sports and CineVerse | A return link opens the Business, Sports or Entertainment section of the News Desk respectively. |

## Ranking and examples

The matcher evaluates whole words and phrases after Unicode normalization. Specific phrases such as “advance tax” receive higher priority than an article's broad category. The title carries the most weight, followed by the excerpt, editorial category, and corroborating headlines. Without a headline, excerpt or trusted category match, a broad topic needs two distinct related headlines. Specific tools need direct story evidence. Closely ranked topics can share the block. Repeated destinations and tools disabled in Admin are filtered before rendering.

When topical matching produces no links, the same placement displays Popular tools on ContentVerse. The shortlist uses the Tools directory’s 30-day ranking by signed-in visits. Quick tools fill any gaps, and the directory itself remains available when no enabled shortlist tool is available.

- Cricket → live sports scores and cricket guides. Football → sports scores.
- A listed-company buyback → Indian markets and MoneyVerse. An advance-tax deadline → Advance Tax Installment Calculator and SalaryVerse.
- GST → GST calculator and BusinessVerse. Recruitment → Jobs and Resume Maker. An admit-card story → ExamVerse and exam documents.
- OTT releases → CineVerse and the streaming guide. Vande Bharat updates → train running status, PNR and TravelVerse.
- A digital-arrest story → CyberVerse safety resources. Government schemes → YojanaVerse. Jewellery or gold prices → GoldVerse and HUID verification.

No model call, profile lookup, extra content fetch, or new database table is required to rank suggestions. The matching rules and destinations are maintained in [content-recommendations.ts](../lib/seo/content-recommendations.ts). Headline rules can be extended as recurring topics appear in traffic.

## Measurement and rollout

Page Visits → Public traffic → Content recommendations shows daily IST impressions and clicks for each placement within the selected dates. The site counts an impression when its recommendation section comes into view and counts destination clicks separately. Existing GA4 events also carry the placement and destination path. The events use fixed placement names and registered internal paths, with no article text, search text, or user identifiers in the payload.

Review placement activity after a week of comparable traffic. Inspect destinations and topics that receive impressions but few clicks before expanding rules. Add reciprocal News Desk links to additional modules when there is a useful working category filter. Use an editorial review for new high-traffic topics and use popular tools for stories that have no genuinely relevant tool.

Verification covers punctuation and bilingual terms, conflicting topic signals, disabled tools, duplicate links, the popular fallback on low-confidence topics, and the page and filter entry points.
