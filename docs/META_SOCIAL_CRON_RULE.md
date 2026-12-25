# ContentVerse Facebook and Instagram cron rule

This rule controls automatic posting from contentverse.co.in to the ContentVerse Facebook Page and Instagram @contentverse_india.

Automatic posting is allowed only through the official Meta Graph API. Browser automation, scraping, and posting from a personal profile are not allowed.

## What may be posted

Post only public editorial content:

- A published blog with a unique public image or an original text card made from that article.
- A published reel with a public thumbnail or video
- Morning and evening briefings use one layout with 8–10 items. Morning covers 5:30 pm IST the prior day through publication. Evening covers midnight IST through publication. Archived search trends with matching coverage lead, followed by fresh public ContentVerse stories from the same window as needed.
- One Trending in India card per day for a current search trend with related public coverage and a matching ContentVerse topic page. Include clear keywords, the event or report behind the trend, and the source.
- One public market-open card and one public market-close card on weekdays, showing Nifty 50 and Sensex at the top, then up to five gainers and five losers ranked from verified Nifty constituent quotes
- A public cricket match-start card, at most 2 per day, when a match is about to start
- One rotation card for an approved public tool, government-scheme guide or careers page. Show what readers can do, include a verified use case where available, and link to the matching page on ContentVerse.

These cards are original ContentVerse images. They are not copies of a private email, and they must not include any reader's watchlist, email address, or subscriber list.

Market cards must say they are a market snapshot, not investment advice.

Each social post must have:

- A clear title
- A short original summary of at least 80 characters
- A real image. Instagram image posts must be JPEG, at most 8 MB, and between 4:5 and 1.91:1
- A destination that matches the caption

Facebook captions may include the article URL because Page links are clickable.
Instagram captions must not include the full article URL, because caption links are not clickable. Point readers to the link in bio at https://contentverse.co.in.

Use as much of each platform caption limit as the article allows: Instagram up to 2200 characters, Facebook up to 15000 characters. Keep a blank line between paragraphs.

Every Facebook and Instagram caption must end with the same 4 ContentVerse hashtags:
#ContentVerse #ContentVerseIndia #ContentVerseNews #ContentVerseDaily
Do not add category, news, or other topic hashtags.

## What must never be posted

Do not post private or personal events:

- Inactive-reader reminders
- Onboarding nudges
- Streak alerts
- Creator weekly digests
- Personalised weekly reading digests
- Cricket reminders sent to subscribed readers
- Stock watchlist open or close alerts for a reader's own symbols
- Tool-alert digests
- Emails, phone numbers, addresses, payment details, or push tokens

Do not post:

- Drafts, scheduled, rejected, paid, or premium content
- Posts without an image
- Generic fallback covers such as news-brand-cover.jpg or og-default.jpg
- Thin, duplicate, or near-duplicate titles
- Scraped or copied media without rights
- Third-party commercial reels or off-site sales links
- Misleading health or finance claims
- Engagement bait, adult content, hate, violence, or content involving minors

Photorealistic AI images must be disclosed on Instagram with the AI-generated flag.

## Posting schedule

Regular news has 19 hourly IST slots from 5 am through 11 pm, with a 60-minute minimum between news posts. Eligible public news still passes the original editorial checks. Each hourly slot carries at most one story, with separate delivery tracking per platform.

The 12 independent fixed slots are six tool cards (6:20 am, 8:20 am, 11:20 am, 1:20 pm, 4:20 pm, and 8:20 pm), two market cards (9:30 am and 3:30 pm on trading days), two briefings (7 am and 7 pm) and two Headline cards (8:40 am and 6:40 pm). Tools use direct page links and rotate through the saved library without repeating a tool during the same day. Market cards require current-session quotes.

Cron checks every five minutes, publishes one item per run and stops at midnight IST. Meta’s Instagram publishing quota and Facebook API rules apply. The 48-hour lookback applies to standalone news.

## Skip order

If an item fails a rule, skip it and leave a reason in the cron log. Do not invent an image, rewrite a private notification into a public post, or post a link that opens a different page from the caption.

## Reusable tool cards

- The checked-in `scripts/meta-tool-spotlights.json` covers each current public tools sitemap URL, including Hindi versions and tool hubs.
- Refresh the catalog after a tools release with `npx tsx scripts/generate-meta-tool-spotlights.ts` from the source checkout. Deploy the catalog alongside the publisher. If a new page lacks tool metadata or localized copy, the generator prints its path so you can add the missing copy.
- On the cron host, run `node scripts/cron-meta-social.mjs --prepare-tool-cards` from the app root to generate or verify all current 1080 × 1350 JPEGs. Run `node scripts/cron-meta-social.mjs --list-tool-cards` to list page-to-image mappings. These commands do not contact Meta or publish.
- Cards live in the site's persistent `data/uploads` directory. The filename depends on the card content, layout and encoding settings. A scheduled post or retry uses the same saved URL for the same card. Updating a title, description or layout creates a new URL while older published image URLs remain available.
- The Linux host uses Noto Sans Devanagari for Hindi text. On Amazon Linux the package is `google-noto-sans-devanagari-fonts`.

## News cards

Use `scripts/cron-meta-social.sh --preview-news-cards` to render eligible news cards and inspect the trending captions. Preview mode does not publish.

For a reviewed trending story, use `scripts/cron-meta-social.sh --queue-trending /path/to/draft.json`. Provide `href` (a ContentVerse `/trending/` path), `title`, `reason`, `source`, `sourceUrl`, and two or three `keywords`. This reserves the next otherwise eligible slot. The daily draft is saved in `data/meta-social-trending` and reused if one platform needs a retry. Facebook links directly to the topic and its coverage source. Instagram gives the topic name and directs readers to the link in bio.

Market cards use timestamped public index quotes and recheck the displayed movers against the provider. The opening card requires both indices to have updated during that day’s regular session in the past 25 minutes. It shows their opening levels and opening changes from the previous close, alongside the latest session movers. The closing card requires both quotes to be from around that day’s close. An API response timestamp alone does not qualify. Market cards show the quote time. Briefing stories are saved when first sent so a platform retry uses the same stories.

The publisher captures the public trending feed twice an hour, retains three days of half-hour snapshots, for use in the briefing and headline cards.

## Image module labels

Social cards and social copies of existing covers show the source module. Editorial news, briefings and search trends use NewsVerse. Market cards use MoneyVerse, cricket uses Sports, scheme cards use YojanaVerse and job cards use JobVerse. Reel thumbnails use Reels. Tool labels come from the site's tool and hub catalog. The module label is included in the image version, so already-published image URLs remain available.

Use `scripts/cron-meta-social.sh --retry-news-only` to check for a recent news article missing on one platform. It respects reserved slots and skips the platform that already published.
