import { CONTACT_EMAIL } from "@/lib/site-contact";
import { SHOW_THIRD_PARTY_CREDITS } from "@/lib/site/third-party-credits";

export type SiteMapItem = {
  label: string;
  href?: string;
  detail?: string;
  children?: SiteMapItem[];
};

export type SiteMapGroup = {
  heading: string;
  items: SiteMapItem[];
};

export type SiteMapModule = {
  id: string;
  label: string;
  color: "rose" | "violet" | "sky" | "amber" | "emerald" | "orange" | "fuchsia" | "slate" | "red";
  href?: string;
  tag?: string;
  summary: string;
  groups: SiteMapGroup[];
};

export const SITE_MAP_NAV = {
  label: "ContentVerse India NAV",
  href: "/",
  summary: "Global header — logo, search, categories, finance ticker, notifications & profile",
  links: [
    { label: "ContentVerse India AI", href: "/ai" },
    { label: "Home", href: "/" },
    { label: "Blogs", href: "/blogs" },
    { label: "Reels", href: "/reels" },
    { label: "Sports", href: "/sports" },
    { label: "Finance", href: "/finance" },
    { label: "CineVerse", href: "/cineverse" },
    { label: "GoldVerse", href: "/goldverse" },
    { label: "MoneyVerse", href: "/moneyverse" },
    { label: "Jobs", href: "/jobs" },
    { label: "Exam Results", href: "/results" },
  ],
  actions: [
    { label: "Sign In", href: "/auth/sign-in" },
    { label: "Write", href: "/dashboard/create" },
    { label: "Dashboard", href: "/dashboard" },
  ],
};

export const SITE_MAP_MODULES: SiteMapModule[] = [
  {
    id: "home",
    label: "Home",
    color: "rose",
    href: "/",
    summary: "Landing page — discovery, trending content & live widgets",
    groups: [
      {
        heading: "Page sections",
        items: [
          {
            label: "Hero & featured stories",
            href: "/",
            detail: "Editor picks and latest published articles",
          },
          {
            label: "Trending & popular",
            href: "/blogs",
            detail: "Most-read blogs in the last 7 days",
          },
          {
            label: "Category highlights",
            href: "/categories",
            detail: "Quick entry into 21+ topics",
          },
        ],
      },
      {
        heading: "Live widgets",
        items: [
          {
            label: "Market strip",
            href: "/finance",
            detail: "Nifty 50, Sensex & top gainers ticker",
            children: [
              { label: "Live price refresh", detail: SHOW_THIRD_PARTY_CREDITS ? "Yahoo Finance + NSE data" : "Live market data" },
              { label: "Tap to open Finance hub", href: "/finance" },
            ],
          },
          {
            label: "Sports ticker",
            href: "/sports",
            detail: "Live cricket scores on homepage",
          },
          {
            label: "Reels carousel",
            href: "/reels",
            detail: "Short-form preview cards",
          },
        ],
      },
      {
        heading: "Engagement",
        items: [
          { label: "Newsletter signup", detail: "Weekly digest subscription" },
          { label: "Reading streaks", href: "/dashboard", detail: "Track daily reading habit" },
          { label: "Site stats", detail: "Articles, creators & readers count" },
        ],
      },
      {
        heading: "Platform flow · Verse hubs",
        items: [
          {
            label: "CineVerse",
            href: "/cineverse",
            detail: "Movies, OTT & AI watchlist",
            children: [
              { label: SHOW_THIRD_PARTY_CREDITS ? "TMDB movie search" : "Movie search", detail: "Find films by title" },
              { label: "Personal watchlist", detail: "Save films to watch later" },
              { label: "AI picks", detail: "Recommendations for you" },
            ],
          },
          {
            label: "GoldVerse",
            href: "/goldverse",
            detail: "Gold rates & hallmark tools",
            children: [
              { label: "Major city gold rates", detail: "Daily 22K / 24K prices" },
              { label: "HUID verification", href: "/huid-verification", detail: "Free BIS hallmark check" },
              { label: "Hallmark buyer guide", detail: "Spot fake gold tips" },
            ],
          },
          {
            label: "MoneyVerse",
            href: "/moneyverse",
            detail: "UPI expense tracker India",
            children: [
              { label: "Screenshot Scan (OCR)", href: "/moneyverse/screenshot-scan", detail: "UPI image → auto-fill expense" },
              { label: "Bank Statement Analyzer", href: "/moneyverse/bank-statement-analyzer", detail: "PDF/image → transactions, cash flow & CSV" },
              { label: "Budget planner", detail: "Per-category monthly limits" },
              { label: "SIP & card reminders", detail: "Never miss a due date" },
            ],
          },
          {
            label: "DocumentVerse",
            href: "/documentverse",
            detail: "Image KB, passport, Aadhaar, exam docs & PDFs",
          },
          {
            label: "DailyVerse",
            href: "/dailyverse",
            detail: "Aaj ka Panchang, holidays, rates & daily GK",
          },
          {
            label: "ExamVerse",
            href: "/examverse",
            detail: "Exam calculators, typing practice & mock tests",
          },
          {
            label: "LanguageVerse",
            href: "/languageverse",
            detail: "Hindi transliteration, keyboard, Kruti Dev & letters",
          },
          {
            label: "SalaryVerse",
            href: "/salaryverse",
            detail: "CTC to in-hand, Old/New tax & job offer compare",
          },
          {
            label: "BusinessVerse",
            href: "/businessverse",
            detail: "GST invoices, Digital Dukaan, Khata & UPI QR",
          },
          {
            label: "GameVerse",
            href: "/gameverse",
            detail: "Daily quizzes, Sudoku, 2048 & word puzzles",
          },
          {
            label: "YojanaVerse",
            href: "/yojanaverse",
            detail: "Government scheme finder & checklists",
          },
          {
            label: "TravelVerse",
            href: "/travelverse",
            detail: "Road trip fuel/EV, railway codes & metro fares",
          },
          {
            label: "CyberVerse",
            href: "/cyberverse",
            detail: "Password, scam URL/SMS & privacy toolkit",
          },
        ],
      },
    ],
  },
  {
    id: "reading",
    label: "Reading",
    color: "sky",
    href: "/blogs",
    summary: "Discover, read and interact with long-form content",
    groups: [
      {
        heading: "Browse",
        items: [
          { label: "Explore all blogs", href: "/blogs", detail: "Filter by latest, trending, editor picks" },
          { label: "Categories", href: "/categories", detail: "Technology, AI, lifestyle, sports & more" },
          { label: "Category page", href: "/category/technology", detail: "Subscribe to category updates" },
          { label: "Bookmarks", href: "/bookmarks", detail: "Saved articles across devices" },
          { label: "Leaderboard", href: "/leaderboard", detail: "Top creators & active readers" },
        ],
      },
      {
        heading: "Article experience",
        items: [
          {
            label: "Blog post page",
            href: "/blogs",
            detail: "Full article with cover, author & related reads",
            children: [
              { label: "Comments & replies", detail: "Threaded discussion" },
              { label: "Reactions", detail: "Like, love, fire, clap, insightful" },
              { label: "Tip", detail: "Send ₹ tips to creator wallet" },
              { label: "Bookmark & repost", detail: "Save or share to profile" },
              { label: "AI summary", detail: "One-tap article summary" },
              { label: "Reading history", detail: "Track progress & time spent" },
              { label: "Related recommendations", detail: "Similar articles for you" },
            ],
          },
          { label: "Author profile", href: "/leaderboard", detail: "Follow creators, view their posts" },
          { label: "Polls & quizzes", detail: "Interactive content on articles" },
        ],
      },
    ],
  },
  {
    id: "creators",
    label: "Creators",
    color: "violet",
    href: "/dashboard",
    summary: "Write, publish, monetize and grow your audience",
    groups: [
      {
        heading: "Studio",
        items: [
          { label: "Dashboard home", href: "/dashboard", detail: "Overview, streaks, quick actions" },
          {
            label: "Write article",
            href: "/dashboard/create",
            detail: "Rich text editor with cover image",
            children: [
              { label: "AI writing assist", detail: "Draft, expand & SEO suggestions" },
              { label: "SEO fields", detail: "Meta title, description, slug" },
              {
                label: "Blog scheduling",
                detail: "Pick future date/time (IST) — auto-publishes via cron",
              },
              { label: "Submit for review", detail: "Goes to moderation queue" },
            ],
          },
          {
            label: "My blogs",
            href: "/dashboard/blogs",
            detail: "All · Published · Pending · Drafts · Rejected",
            children: [
              { label: "Scheduled posts", detail: "Upcoming auto-publish times in IST" },
              { label: "Draft preview", detail: "Author-only private preview before go-live" },
              { label: "Edit live posts", detail: "Save changes without unpublishing" },
            ],
          },
          { label: "Edit blog", href: "/dashboard/blogs", detail: "Update published or draft posts" },
          { label: "Bookmarks", href: "/dashboard/bookmarks", detail: "Your saved reading list" },
        ],
      },
      {
        heading: "Growth & money",
        items: [
          { label: "Analytics", href: "/dashboard/analytics", detail: "Views, engagement & traffic sources" },
          { label: "Earnings", href: "/dashboard/earnings", detail: "Tips received & wallet balance" },
          { label: "Withdraw", href: "/dashboard/earnings", detail: "Request payout to bank/UPI" },
          { label: "Achievements", href: "/dashboard/achievements", detail: "Badges for milestones" },
          { label: "Referral program", href: "/dashboard", detail: "Invite friends, earn rewards" },
        ],
      },
      {
        heading: "Programs",
        items: [
          {
            label: "Creator Program",
            href: "/creator-program",
            detail: "Verification badge & featuring",
            children: [
              { label: "Apply via email", detail: CONTACT_EMAIL },
              { label: "2 published posts required", detail: "Quality review ~7 days" },
            ],
          },
          {
            label: "Premium",
            href: "/premium",
            detail: "Creator plan ₹199/mo · Reader ₹199/mo",
            children: [
              { label: "Priority review", detail: "Faster moderation queue" },
              { label: "Enhanced analytics", detail: "30-day deep stats" },
              { label: "Paid posts", detail: "Subscriber-only articles" },
            ],
          },
        ],
      },
      {
        heading: "Alerts",
        items: [
          { label: "Notifications", href: "/dashboard/notifications", detail: "Likes, comments, follows, tips" },
          { label: "Push notifications", href: "/dashboard/settings", detail: "Browser & mobile alerts" },
          { label: "Weekly digest email", detail: "Personalized article picks" },
        ],
      },
    ],
  },
  {
    id: "reels",
    label: "Reels",
    color: "fuchsia",
    href: "/reels",
    summary: "Short vertical video & image posts",
    groups: [
      {
        heading: "Consumer",
        items: [
          { label: "Reels feed", href: "/reels", detail: "Infinite scroll shorts" },
          { label: "Reel detail", href: "/reels", detail: "Full-screen view with caption" },
          { label: "Like & comment", detail: "Engage with creators" },
          { label: "View count", detail: "Tracked per reel" },
        ],
      },
      {
        heading: "Creator tools",
        items: [
          { label: "My reels", href: "/dashboard/reels", detail: "Manage all your shorts" },
          { label: "Create reel", href: "/dashboard/reels/create", detail: "Upload video or image" },
          { label: "Edit reel", href: "/dashboard/reels", detail: "Update caption & thumbnail" },
          { label: "Moderation queue", detail: "Pending approval before publish" },
        ],
      },
    ],
  },
  {
    id: "sports",
    label: "Sports",
    color: "emerald",
    href: "/sports",
    summary: "Cricket scores, news, teams & live match centre",
    groups: [
      {
        heading: "Live",
        items: [
          { label: "Sports home", href: "/sports", detail: "Live, upcoming & recent matches" },
          {
            label: "Match centre",
            href: "/sports",
            detail: "Ball-by-ball scorecard",
            children: [
              { label: "Live commentary", detail: "Over-by-over updates" },
              { label: "Scorecard", detail: "Batting & bowling stats" },
              { label: "Match reminders", detail: "Push alert 30 min before start" },
            ],
          },
        ],
      },
      {
        heading: "Browse",
        items: [
          { label: "Teams", href: "/sports/teams", detail: "International & domestic squads" },
          { label: "Team profile", href: "/sports/teams", detail: "Squad, stats & fixtures" },
          { label: "Players", href: "/sports/players", detail: "Search & trending players" },
          { label: "Player profile", href: "/sports/players", detail: "Career stats & recent form" },
          { label: "Series & tournaments", href: "/sports", detail: "Points table, schedule & squads" },
          { label: "Cricket news", href: "/sports", detail: "Latest stories & match reports" },
        ],
      },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    color: "amber",
    href: "/finance",
    summary: "Indian markets + MoneyVerse guides — gold, SIP, loans & tax",
    groups: [
      {
        heading: "Markets",
        items: [
          { label: "Finance hub", href: "/finance", detail: "Nifty 50, Sensex overview" },
          { label: "Top gainers", href: "/finance", detail: "Best performers today" },
          { label: "Top losers", href: "/finance", detail: "Biggest declines today" },
          { label: "Top 10 stocks", href: "/finance", detail: "Most tracked symbols" },
          {
            label: "Stock detail page",
            href: "/finance",
            detail: "Price, chart & company info",
            children: [
              { label: "3-month price chart", detail: "Daily OHLC data" },
              { label: "Day high / low / volume", detail: "Live quote fields" },
            ],
          },
        ],
      },
      {
        heading: "MoneyVerse guides",
        items: [
          { label: "Gold Price Today", href: "/goldverse", detail: "22K & 24K rates + HUID" },
          { label: "Silver Price Today", href: "/guides/money/silver-rate-today-india-cities", detail: "Chandi rate India" },
          { label: "SIP", href: "/guides/money/sip-calculator-india-beginners-guide", detail: "Systematic investment plans" },
          { label: "Mutual Funds", href: "/guides/money/sip-calculator-india-beginners-guide", detail: "Equity SIP basics" },
          { label: "Stocks", href: "/finance/stocks", detail: "Share market basics" },
          { label: "IPO", href: "/finance/ipo", detail: "IPO apply & allotment basics" },
          { label: "FD", href: "/guides/money/fd-vs-rd-india-guide", detail: "Fixed deposit + calculator" },
          { label: "RD", href: "/guides/money/fd-vs-rd-india-guide", detail: "Recurring deposit + calculator" },
          { label: "Loans", href: "/guides/money/emi-calculator-india-guide", detail: "EMI & borrowing basics" },
          { label: "Credit Cards", href: "/guides/money/credit-card-minimum-due-india", detail: "Bills & smart habits" },
          { label: "Credit Score", href: "/guides/money/credit-score-cibil-india-guide", detail: "CIBIL basics" },
          { label: "Tax", href: "/guides/money/salary-tax-calculator-india-guide", detail: "Salary tax & GST tools" },
        ],
      },
      {
        heading: "Watchlist & alerts",
        items: [
          {
            label: "Personal watchlist",
            href: "/finance",
            detail: "Add/remove NSE stocks",
            children: [
              { label: "Market open email", detail: "All watchlist stocks in one mail" },
              { label: "Market close email", detail: "Close price + % change" },
              { label: "Top 5 gainers & losers", detail: "Nifty 50 movers in same email" },
              { label: "Push + in-app alerts", detail: "Per-stock notifications" },
            ],
          },
          { label: "Stock search", href: "/finance", detail: "Find symbols by name" },
        ],
      },
    ],
  },
  {
    id: "contentverse-ai",
    label: "ContentVerse India AI",
    color: "violet",
    href: "/ai",
    tag: "New",
    summary: "AI product — ask, summarise, resume, finance, bank PDF & screenshot OCR",
    groups: [
      {
        heading: "Chat modes",
        items: [
          { label: "Ask Anything", href: "/ai?mode=ask", detail: "General India-first Q&A" },
          { label: "Summarize Article", href: "/ai?mode=summarize", detail: "Paste text → short summary" },
          { label: "Explain Simply", href: "/ai?mode=explain", detail: "Plain language explanations" },
          { label: "Compare Two Things", href: "/ai?mode=compare", detail: "SIP vs FD style comparisons" },
          { label: "Generate Job Resume", href: "/ai?mode=resume", detail: "India-ready resume draft" },
          { label: "Calculate Finance", href: "/ai?mode=finance", detail: "EMI/SIP/tax guidance + calculators" },
          { label: "Analyze PDF", href: "/ai?mode=pdf", detail: "Paste PDF text for insights" },
        ],
      },
      {
        heading: "Upload tools",
        items: [
          {
            label: "Analyze Bank Statement",
            href: "/moneyverse/bank-statement-analyzer",
            detail: "Income, expense, top category, subscriptions",
          },
          {
            label: "Read Screenshot",
            href: "/moneyverse/screenshot-scan",
            detail: "UPI OCR → MoneyVerse expense",
          },
        ],
      },
    ],
  },
  {
    id: "cineverse",
    label: "CineVerse",
    color: "violet",
    href: "/cineverse",
    summary: "Movie search engine — OTT date, cast, trailer, where to watch India",
    groups: [
      {
        heading: "Discover",
        items: [
          { label: "CineVerse hub", href: "/cineverse", detail: "Trending movies & streaming picks" },
          {
            label: "Movie search",
            href: "/cineverse",
            detail: SHOW_THIRD_PARTY_CREDITS ? "TMDB-powered lookup" : "Search by title",
            children: [
              { label: "Search by title", detail: "Find any film instantly" },
              {
                label: "Movie detail page",
                href: "/cineverse",
                detail: "Release, cast, trailer, story, rating, OTT, where to watch, reviews",
              },
            ],
          },
          { label: "Watchlist", href: "/cineverse", detail: "Save films — sign in to sync" },
          { label: "AI picks", href: "/cineverse", detail: "Personalized recommendations" },
        ],
      },
      {
        heading: "On every movie page",
        items: [
          { label: "Release Date", href: "/cineverse", detail: "Theatrical window India" },
          { label: "Cast", href: "/cineverse", detail: "Actors & characters" },
          { label: "Trailer", href: "/cineverse", detail: SHOW_THIRD_PARTY_CREDITS ? "YouTube official trailers" : "Official trailers" },
          { label: "Story", href: "/cineverse", detail: "Plot synopsis" },
          { label: "Rating", href: "/cineverse", detail: SHOW_THIRD_PARTY_CREDITS ? "TMDB score + IMDb link" : "Viewer score" },
          { label: "OTT Release", href: "/cineverse", detail: "Digital release date India" },
          { label: "Where to Watch", href: "/cineverse", detail: "Streaming / rent / buy India" },
          { label: "Reviews", href: "/cineverse", detail: "Public reviews when available" },
        ],
      },
    ],
  },
  {
    id: "goldverse",
    label: "GoldVerse",
    color: "amber",
    href: "/goldverse",
    summary: "Live gold rates, BIS HUID verification and hallmark buyer tools",
    groups: [
      {
        heading: "Gold & hallmark",
        items: [
          {
            label: "Gold rates",
            href: "/goldverse",
            detail: "Major Indian cities — 22K & 24K",
            children: [
              { label: "City search", detail: "Find rate in your city" },
              { label: "Daily refresh", detail: "Updated market prices" },
            ],
          },
          {
            label: "HUID verification",
            href: "/huid-verification",
            detail: "Verify BIS Hallmark Unique ID online",
            children: [
              { label: "3 free checks", detail: "Per ContentVerse India account" },
              { label: "Official BIS database", detail: "Purity & jeweller details" },
            ],
          },
          { label: "Hallmark guide", href: "/goldverse", detail: "Understand BIS marking" },
          { label: "Fake gold checklist", href: "/goldverse", detail: "Buyer safety before you pay" },
        ],
      },
    ],
  },
  {
    id: "moneyverse",
    label: "MoneyVerse",
    color: "emerald",
    href: "/moneyverse",
    summary: "Expense tracker, budgets, reminders & UPI screenshot OCR for India",
    groups: [
      {
        heading: "Expense tracking",
        items: [
          { label: "MoneyVerse hub", href: "/moneyverse", detail: "Monthly expenses, budgets & reports" },
          {
            label: "Screenshot Scan (OCR)",
            href: "/moneyverse/screenshot-scan",
            detail: "Upload UPI payment screenshot — OCR auto-fills amount & merchant",
            children: [
              { label: "PhonePe / GPay / Paytm", detail: "Payment success screen images" },
              { label: "Amount & merchant extract", detail: "AI reads the image" },
              { label: "Review & save", detail: "Edit category before saving expense" },
            ],
          },
          {
            label: "Bank Statement Analyzer",
            href: "/moneyverse/bank-statement-analyzer",
            detail: "Analyze statement PDF/image — credits, debits, categories & CSV",
            children: [
              { label: "5 free analyses", detail: "Per signed-in user" },
              { label: "Admin unlimited", detail: "ADMIN & SUPER_ADMIN" },
              { label: "Private processing", detail: "Files and results are not stored" },
            ],
          },
          { label: "Manual expense entry", href: "/moneyverse", detail: "UPI, cash, card & categories" },
          { label: "Monthly report", href: "/moneyverse", detail: "Category-wise spending bars" },
        ],
      },
      {
        heading: "Planning",
        items: [
          { label: "Budget planner", href: "/moneyverse", detail: "Per-category monthly limits" },
          { label: "Payment reminders", href: "/moneyverse", detail: "Credit card, SIP & custom due dates" },
        ],
      },
    ],
  },
  {
    id: "india-tools",
    label: "India Tools",
    color: "sky",
    href: "/tools",
    summary: "Free daily-use checkers — weather, currency, QR, nearby places, IFSC, pincode, RTO, fuel, EMI, SIP",
    groups: [
      {
        heading: "Daily & generators",
        items: [
          { label: "Weather", href: "/tools/weather", detail: "7-day forecast by Indian city" },
          { label: "Currency Converter", href: "/tools/currency-converter", detail: "INR & world rates" },
          { label: "Age Calculator", href: "/tools/age-calculator", detail: "Exact years, months, days" },
          { label: "QR Generator", href: "/tools/qr-generator", detail: "URL, UPI, text → PNG" },
          { label: "Barcode Generator", href: "/tools/barcode-generator", detail: "CODE128 labels" },
          { label: "UUID Generator", href: "/tools/uuid-generator", detail: "Random UUID v4" },
          { label: "Indian Holidays", href: "/tools/indian-holidays", detail: "Public holiday calendar" },
        ],
      },
      {
        heading: "Maps & nearby",
        items: [
          { label: "Geo Location", href: "/tools/geo-location", detail: "Lat/long & reverse address" },
          { label: "Nearby Places", href: "/tools/nearby-places", detail: "Hotels, food, hospitals & more" },
          { label: "Nearby Hotels", href: "/tools/nearby-hotels", detail: "Lodging near you or city" },
          { label: "Nearby Restaurants", href: "/tools/nearby-restaurants", detail: "Food near you or city" },
          { label: "Nearby Hospitals", href: "/tools/nearby-hospitals", detail: "Clinics & hospitals" },
          { label: "Nearby Schools", href: "/tools/nearby-schools", detail: "Schools by location" },
          { label: "Nearby ATMs", href: "/tools/nearby-atms", detail: "Cash ATMs nearby" },
        ],
      },
      {
        heading: "Banking & address",
        items: [
          { label: "IFSC Finder", href: "/tools/ifsc-finder", detail: "Bank branch, MICR, NEFT/RTGS/UPI" },
          { label: "Pincode Finder", href: "/tools/pincode-finder", detail: "Post office, district & state" },
        ],
      },
      {
        heading: "Vehicle",
        items: [
          {
            label: "RTO Finder",
            href: "/tools/rto-finder",
            detail: "1,200+ RTO codes with office address",
            children: [
              { label: "Search by city", detail: "e.g. Bareilly, Pune, Delhi" },
              { label: "Search by code", detail: "e.g. UP25, MH12, DL01" },
            ],
          },
          {
            label: "Vehicle Plate Decoder",
            href: "/tools/vehicle-plate-decoder",
            detail: "State, RTO & BH series from number plate",
          },
        ],
      },
      {
        heading: "Finance calculators",
        items: [
          { label: "EMI Calculator", href: "/tools/emi-calculator", detail: "Home / car / personal loan EMI" },
          { label: "SIP Calculator", href: "/tools/sip-calculator", detail: "Mutual fund SIP maturity estimate" },
          { label: "PAN / GSTIN Check", href: "/tools/pan-gstin-checker", detail: "Format & checksum validation" },
          { label: "FSSAI Check", href: "/tools/fssai-checker", detail: "14-digit license format" },
          { label: "Election Info", href: "/tools/election-info", detail: "EPIC format & ECI links" },
        ],
      },
      {
        heading: "Daily rates",
        items: [
          {
            label: "Petrol & Diesel Price",
            href: "/tools/fuel-price",
            detail: "City-wise fuel prices India",
          },
        ],
      },
    ],
  },
  {
    id: "jobs",
    label: "Jobs",
    color: "orange",
    href: "/jobs",
    summary: "Government and private sector job listings for India",
    groups: [
      {
        heading: "Listings",
        items: [
          { label: "Jobs home", href: "/jobs", detail: "All categories in one place" },
          { label: "Government jobs", href: "/jobs/govt", detail: "Sarkari naukri, exams & results" },
          { label: "Private jobs", href: "/jobs/private", detail: "Tech, startup & corporate roles" },
        ],
      },
      {
        heading: "Features",
        items: [
          { label: "Filter by category", detail: "Location, sector & type" },
          { label: "External apply links", detail: "Redirect to official portals" },
          { label: "Daily sync", detail: "Fresh listings via cron" },
        ],
      },
    ],
  },
  {
    id: "account",
    label: "Account",
    color: "slate",
    summary: "Authentication, profile & personal settings",
    groups: [
      {
        heading: "Auth",
        items: [
          { label: "Sign in", href: "/auth/sign-in", detail: "Email + password or Google OAuth" },
          { label: "Sign up", href: "/auth/sign-up", detail: "Create free creator account" },
          { label: "Sign out", detail: "Clear session & cookies" },
        ],
      },
      {
        heading: "Profile",
        items: [
          { label: "Public profile", href: "/leaderboard", detail: "Username, avatar, bio & posts" },
          { label: "Follow creators", detail: "Feed from people you follow" },
          { label: "Settings", href: "/dashboard/settings", detail: "Profile, notifications, theme" },
          { label: "Reading challenges", href: "/dashboard", detail: "Daily goals & streaks" },
        ],
      },
    ],
  },
];

export const SITE_MAP_ADMIN: SiteMapModule = {
  id: "admin",
  label: "Admin Panel",
  color: "red",
  tag: "Staff only",
  href: "/admin",
  summary:
    "Secure back-office for MODERATOR, ADMIN & SUPER_ADMIN roles — sidebar navigation, pending badges & platform controls",
  groups: [
    {
      heading: "Access & layout",
      items: [
        {
          label: "Role-gated entry",
          href: "/admin",
          detail: "Redirects to sign-in or dashboard if not admin",
          children: [
            { label: "MODERATOR", detail: "Content review access" },
            { label: "ADMIN", detail: "Full platform management" },
            { label: "SUPER_ADMIN", detail: "User promotion & password reset" },
          ],
        },
        {
          label: "Admin sidebar",
          detail: "Sticky left nav with live pending badges",
          children: [
            { label: "Approve blogs badge", detail: "Count of PENDING submissions" },
            { label: "Approve reels badge", detail: "Count of pending shorts" },
            { label: "Creator dashboard link", detail: "Switch back to writer studio" },
          ],
        },
        {
          label: "Admin View banner",
          detail: "Top strip when browsing site as admin",
        },
        {
          label: "Admin View button",
          detail: "Quick entry from main navbar or profile menu",
        },
      ],
    },
    {
      heading: "Dashboard",
      items: [
        {
          label: "Admin home",
          href: "/admin",
          detail: "Platform overview at a glance",
          children: [
            { label: "Total users stat", href: "/admin/users", detail: "Registered accounts" },
            { label: "Published blogs stat", href: "/admin/blogs", detail: "Live articles count" },
            { label: "Pending review stat", detail: "Awaiting moderation" },
            { label: "Drafts stat", detail: "Unpublished creator drafts" },
            { label: "Pending moderation list", detail: "Preview + quick open each blog" },
            { label: "Quick links panel", detail: "Shortcuts to every admin tool" },
          ],
        },
        {
          label: "Admin account",
          href: "/admin/account",
          detail: "Your staff profile & session info",
        },
      ],
    },
    {
      heading: "Moderation",
      items: [
        {
          label: "Approve blogs",
          href: "/admin/moderation",
          detail: "Review creator submissions before they go live",
          children: [
            { label: "PENDING queue", detail: "New posts waiting for human review" },
            { label: "Approve & publish", detail: "Sets status PUBLISHED + notifies author" },
            { label: "Reject with reason", detail: "Sends feedback to creator" },
            { label: "Request edits", detail: "Return to author for changes" },
          ],
        },
        {
          label: "Approve reels",
          href: "/admin/reels-moderation",
          detail: "Review short video & image reels",
          children: [
            { label: "Pending reels queue", detail: "Badge count in sidebar" },
            { label: "Approve / reject", detail: "Controls public reels feed visibility" },
          ],
        },
        {
          label: "User reports",
          href: "/admin/reports",
          detail: "Community-flagged content & abuse cases",
          children: [
            { label: "Open reports list", detail: "Submitted via report button" },
            { label: "Resolve or dismiss", detail: "Mark report handled" },
          ],
        },
      ],
    },
    {
      heading: "Content management",
      items: [
        {
          label: "All blogs",
          href: "/admin/blogs",
          detail: "Search & filter entire content library",
          children: [
            {
              label: "Filter by status",
              detail: "Published · Pending · Scheduled · Draft · Rejected · Archived",
            },
            {
              label: "Blog scheduling queue",
              detail: "See posts set to auto-publish (IST times)",
            },
            { label: "Search by title/author", detail: "Find any post quickly" },
            { label: "Archive / restore", detail: "Hide without deleting" },
          ],
        },
        {
          label: "Blog editor (admin)",
          href: "/admin/blogs",
          detail: "Edit any article regardless of owner",
          children: [
            { label: "Cover image & SEO fields", detail: "Full editorial control" },
            { label: "Schedule publish", detail: "Set future go-live time in IST" },
            { label: "Force publish", detail: "Bypass creator submission flow" },
          ],
        },
        {
          label: "AI articles",
          href: "/admin/ai-articles",
          detail: SHOW_THIRD_PARTY_CREDITS ? "Gemini-powered SEO content generation" : "AI SEO content generation",
          children: [
            {
              label: "AI publishing pipeline",
              detail: "Research → Writer → SEO → Image → Reviewer → Publisher",
            },
            { label: "Hot topic picker", detail: "Trending subjects by category" },
            { label: "One-click generate", detail: "Draft + cover via GEMINI_API_KEY" },
            { label: "Daily cron articles", detail: "Scheduled via /api/cron/daily-articles" },
          ],
        },
        {
          label: "Categories",
          href: "/admin/categories",
          detail: "Manage topic taxonomy & metadata",
          children: [
            { label: "Slug, name, description", detail: "21+ editorial categories" },
            { label: "Icons & banner images", detail: "Category page branding" },
          ],
        },
      ],
    },
    {
      heading: "Social publishing",
      items: [
        {
          label: "Meta publishing",
          href: "/admin/meta-publishing",
          detail: "Cross-post blogs & reels to Facebook + Instagram",
          children: [
            { label: "OAuth connect", detail: "Facebook Login + Page token" },
            { label: "Manual Page token", detail: "META_PAGE_ID env fallback" },
            { label: "Publish blog link", detail: "Share article to connected Page" },
            { label: "Publish reel", detail: "Push short video to Instagram" },
            { label: "Publish history log", detail: "Permalinks & error tracking" },
          ],
        },
      ],
    },
    {
      heading: "Users & roles",
      items: [
        {
          label: "All users",
          href: "/admin/users",
          detail: "Search profiles, emails & post counts",
          children: [
            { label: "Filter by role", detail: "USER · VERIFIED_CREATOR · MODERATOR · ADMIN" },
            { label: "Sort by activity", detail: "Recent signups & top creators" },
          ],
        },
        {
          label: "User detail",
          href: "/admin/users",
          detail: "Deep profile view per account",
          children: [
            { label: "Blog breakdown", detail: "Published / pending / draft / rejected" },
            { label: "Follower & view stats", detail: "Creator performance snapshot" },
            { label: "Change password", detail: "SUPER_ADMIN only" },
            { label: "Promote to admin", detail: "Elevate MODERATOR / ADMIN roles" },
          ],
        },
      ],
    },
    {
      heading: "Analytics & revenue",
      items: [
        {
          label: "Analytics",
          href: "/admin/analytics",
          detail: "Platform-wide traffic & engagement",
          children: [
            { label: "Page views trend", detail: "Daily / weekly charts" },
            { label: "Top articles", detail: "Most read content" },
            { label: "User growth", detail: "Signups over time" },
          ],
        },
        {
          label: "Revenue",
          href: "/admin/revenue",
          detail: "Monetization dashboard",
          children: [
            { label: "MRR & ARR", detail: "Monthly / annual recurring revenue" },
            { label: "Tips volume", detail: "Creator tip transactions in ₹" },
            { label: "Ad & premium breakdown", detail: "Revenue by source chart" },
            { label: "Payout controls", detail: "Creator withdrawal settings" },
          ],
        },
      ],
    },
    {
      heading: "CMS & platform settings",
      items: [
        {
          label: "Admin settings",
          href: "/admin/settings",
          detail: "Site identity, homepage & push configuration",
          children: [
            { label: "Branding assets", detail: "Upload logo & favicon to S3" },
            { label: "Firebase push setup", detail: "VAPID key & credentials sync" },
            { label: "Site title & tagline", detail: "Global SEO defaults" },
            { label: "Homepage sections toggle", detail: "Hero, trending, newsletter, etc." },
            { label: "Trending logic", detail: "Likes threshold & refresh interval" },
            { label: "Announcement banner", detail: "Site-wide alert message" },
          ],
        },
        {
          label: "Static pages CMS",
          detail: "About, Premium, Terms, Privacy editable in DB",
          children: [
            { label: "Premium pricing copy", href: "/premium", detail: "Creator ₹199/mo · Reader ₹199/mo" },
            { label: "Legal pages", href: "/terms", detail: "Terms, privacy, cookies, policy" },
          ],
        },
        {
          label: "Cron & automation",
          detail: "Background jobs admins rely on",
          children: [
            { label: "Daily AI articles", detail: "/api/cron/daily-articles" },
            {
              label: "Blog scheduling publish",
              detail: "/api/cron/publish-scheduled — every 10 min",
            },
            { label: "Notification digests", detail: "/api/cron/notifications (inactive|trending|weekly|onboarding|creator|briefing)" },
            { label: "Stock, cricket & streak alerts", detail: "/api/cron/push-alerts (cricket|stocks-open|stocks-close|streak)" },
            { label: "Sports data sync", detail: "/api/cron/sports-sync" },
          ],
        },
      ],
    },
  ],
};

export const SITE_MAP_FOOTER = {
  label: "Footer",
  summary: "Global footer on every page — links, legal & visitor count",
  columns: [
    {
      heading: "Platform",
      items: [
        { label: "Explore", href: "/blogs" },
        { label: "Categories", href: "/categories" },
        { label: "Leaderboard", href: "/leaderboard" },
        { label: "Premium", href: "/premium" },
      ],
    },
    {
      heading: "Creators",
      items: [
        { label: "Write", href: "/dashboard/create" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "Earnings", href: "/dashboard/earnings" },
        { label: "Creator Program", href: "/creator-program" },
      ],
    },
    {
      heading: "Company",
      items: [
        { label: "About", href: "/about" },
        { label: "Careers", href: "/careers" },
        { label: "Press", href: "/press" },
        { label: "Press Kit", href: "/press-kit" },
        { label: "Advertise", href: "/advertise" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      heading: "Legal",
      items: [
        { label: "Terms", href: "/terms" },
        { label: "Privacy", href: "/privacy" },
        { label: "Cookies", href: "/cookies" },
        { label: "Content Policy", href: "/policy" },
        { label: "Site Map", href: "/site-map" },
      ],
    },
  ],
};
