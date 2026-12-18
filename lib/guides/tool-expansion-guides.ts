import type { GuideArticle } from "./registry";

export const TOOL_EXPANSION_GUIDES: GuideArticle[] = [
  {
    slug: "how-to-compress-image-to-20kb-india",
    section: "money",
    title: "How to Compress a Photo to 20 KB for an Online Form",
    shortTitle: "Compress image to 20KB",
    description: "Reduce a photo to 20 KB for an online form and check the exact file size, dimensions and clarity before uploading.",
    keywords: ["compress image to 20kb", "reduce photo size kb", "exam photo size"],
    readingMinutes: 5,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/docverse/compress-image-20kb",
    relatedLabel: "Compress a photo to 20 KB",
    clusterId: "docverse-exam",
    blocks: [
      {
        heading: "Why Indian portals enforce strict KB limits",
        paragraphs: [
          "Government recruitment portals, university admission forms, and banking KYC uploads commonly restrict image files to 20KB–50KB so pages load fast on mobile networks and servers stay responsive during peak application windows.",
          "Instead of cropping out important details or screenshotting an image repeatedly, resizing dimensions and choosing the right JPEG quality preserves sharpness while hitting the exact byte target.",
        ],
      },
      {
        heading: "Steps to hit 20KB cleanly",
        paragraphs: [
          "Open the 20 KB compressor and choose your JPG, PNG or WebP file. Select JPG if your form asks for it, then check the exact byte count and pixel dimensions next to the preview. Your file is processed in your browser.",
        ],
        bullets: [
          "For a strict 20,000-byte cap, check that the displayed output has 20,000 bytes or fewer.",
          "Check clarity at full size before downloading. Keep the original if a smaller copy blurs important details.",
          "If the form specifies both pixel dimensions and a size range, use the exam preset if available. Check both measurements on the downloaded file.",
        ],
      },
    ],
    faqs: [
      { q: "Why does PNG stay larger than 20KB?", a: "PNG uses lossless compression designed for graphics and text. Converting photographs to JPG lets the compressor tune quality down cleanly to 20KB." },
      { q: "Are my photos stored on ContentVerse servers?", a: "No. DocVerse image compression runs locally in your browser using HTML5 Canvas." },
    ],
  },
  {
    slug: "how-to-prepare-signature-for-ssc-application",
    section: "jobs",
    title: "How to Prepare a Signature for SSC & Govt Exam Applications",
    shortTitle: "SSC signature prep guide",
    description: "Practical checklist for scanning, cropping, padding and sizing your signature for SSC, UPSC, IBPS and Railway forms.",
    keywords: ["SSC signature resize", "govt exam signature size", "resize signature"],
    readingMinutes: 5,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/docverse/resize-signature",
    relatedLabel: "Resize Signature Tool",
    clusterId: "docverse-exam",
    sources: [{ label: "SSC Official Portal", href: "https://ssc.gov.in/" }],
    blocks: [
      {
        heading: "Start with clean ink on plain white paper",
        paragraphs: [
          "Always sign with a dark blue or black ballpoint pen on unruled plain white paper in bright, even lighting so shadows do not turn the background grey. Crop tightly around the signature before resizing.",
          "Check the latest official notice or corrigendum for your specific examination cycle, because dimension and KB ranges can change between cycles.",
        ],
      },
      {
        heading: "Resizing without stretching",
        paragraphs: [
          "Using our Resize Signature or Exam Photo and Signature Preparation tool places your cropped signature centered on a clean white background at the target pixel dimensions and checks the file-size range automatically.",
        ],
      },
    ],
    faqs: [
      { q: "Should I sign in ALL CAPS?", a: "Most Indian recruitment notices reject signatures written entirely in capital letters. Follow the exact instruction printed in your cycle notice." },
    ],
  },
  {
    slug: "how-to-calculate-in-hand-salary-india",
    section: "money",
    title: "How to Calculate In-Hand Salary from Annual CTC in India",
    shortTitle: "Calculate in-hand salary",
    description: "Understand how CTC splits into Basic, HRA, Employer PF, Gratuity, Professional Tax and TDS to arrive at monthly take-home pay.",
    keywords: ["calculate in hand salary", "CTC to in hand", "salary breakup India"],
    readingMinutes: 6,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/finance/ctc-salary-breakup",
    relatedLabel: "CTC & Salary Breakup Calculator",
    clusterId: "emi-loans",
    blocks: [
      {
        heading: "Why CTC is not equal to take-home pay",
        paragraphs: [
          "Cost to Company (CTC) includes direct cash earnings plus employer-side statutory benefits like Employer Provident Fund (EPF) and gratuity provisions, as well as variable bonuses.",
          "To estimate monthly take-home pay, subtract employer contributions from CTC to get Gross Salary, then deduct Employee PF (typically 12% of Basic), state Professional Tax (up to ₹200/month in most states), and monthly income tax TDS.",
        ],
      },
    ],
  },
  {
    slug: "how-to-calculate-amazon-seller-profit-india",
    section: "money",
    title: "How to Calculate Amazon, Flipkart & Meesho Seller Profit in India",
    shortTitle: "Marketplace seller profit",
    description: "Account for referral commission, closing fee, shipping, 18% GST on fees, ads and RTO returns before pricing your SKU.",
    keywords: ["Amazon seller profit calculation", "Flipkart profit margin", "RTO loss"],
    readingMinutes: 6,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/business/marketplace-seller-profit",
    relatedLabel: "Marketplace Seller Profit Calculator",
    clusterId: "bizverse-gst",
    blocks: [
      {
        heading: "Hidden costs sellers miss in unit economics",
        paragraphs: [
          "Many new marketplace sellers subtract only product cost and referral commission from selling price. In practice, closing fees, weight-slab shipping charges, 18% GST on marketplace service fees, ad spend, customer returns and COD RTO reverse logistics can erase thin margins.",
          "Use BizVerse's Marketplace Seller Profit Calculator to test return and RTO percentages before locking in your listing price.",
        ],
      },
    ],
  },
  {
    slug: "how-to-create-a-gst-invoice-india",
    section: "money",
    title: "How to Create a GST Invoice in India — Mandatory Fields Checklist",
    shortTitle: "Create a GST invoice",
    description: "Checklist of GSTIN, invoice numbering, HSN/SAC codes, CGST/SGST vs IGST split and bank details for Indian businesses.",
    keywords: ["create GST invoice", "GST invoice format India", "CGST SGST IGST"],
    readingMinutes: 6,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/business/invoice-generator",
    relatedLabel: "GST Invoice Generator",
    clusterId: "bizverse-gst",
    sources: [{ label: "CBIC GST Portal", href: "https://www.gst.gov.in/" }],
    blocks: [
      {
        heading: "Intra-state vs inter-state GST billing",
        paragraphs: [
          "When the supplier and place of supply are in the same state, split the GST rate equally into CGST and SGST. When billing a customer in a different state, apply the combined rate as IGST.",
          "Include sequential invoice numbering, business and customer GSTIN (where registered), HSN or SAC codes, taxable value, tax breakup, and payment terms.",
        ],
      },
    ],
  },
  {
    slug: "how-to-calculate-gold-jewellery-making-charges",
    section: "money",
    title: "How to Calculate Gold Jewellery Price & Making Charges in India",
    shortTitle: "Gold making charges guide",
    description: "Learn the exact formula jewellers use: (Gold rate × weight) + making charges + 3% GST, and how to verify BIS HUID.",
    keywords: ["gold making charges calculation", "22K gold jewellery bill", "HUID check"],
    readingMinutes: 5,
    updatedLabel: "Dec 2026",
    relatedHref: "/goldverse",
    relatedLabel: "GoldVerse & HUID Tools",
    clusterId: "bizverse-gst",
    blocks: [
      {
        heading: "Breaking down a jewellery bill",
        paragraphs: [
          "A standard gold jewellery bill sums net gold weight multiplied by the purity rate (such as 22K or 18K), plus making charges (either a flat ₹/gram rate or a percentage of gold value), plus 3% GST on the combined total.",
          "Always verify the 6-character BIS HUID mark on hallmarked jewellery before completing your purchase.",
        ],
      },
    ],
  },
  {
    slug: "how-to-calculate-required-school-attendance",
    section: "jobs",
    title: "How to Calculate Required School & College Attendance Percentage",
    shortTitle: "School attendance calculator guide",
    description: "Track current attendance % and find out how many consecutive classes you must attend to hit 75% or 85%.",
    keywords: ["calculate 75% attendance", "required attendance formula", "college attendance"],
    readingMinutes: 4,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/education/attendance-calculator",
    relatedLabel: "Attendance Calculator",
    blocks: [
      {
        heading: "How consecutive classes raise your percentage",
        paragraphs: [
          "If your current attendance is below 75%, each new class you attend adds 1 to both classes attended and total classes conducted. Solve (attended + x) / (total + x) ≥ 0.75 to know the minimum classes x you cannot miss.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-cgpa-to-percentage-india",
    section: "jobs",
    title: "How to Convert CGPA to Percentage (CBSE, VTU, Engineering & Universities)",
    shortTitle: "Convert CGPA to percentage",
    description: "Understand common 9.5× CBSE and 10-point university CGPA conversion formulas and why checking your transcript matters.",
    keywords: ["CGPA to percentage", "9.5 CGPA formula", "university percentage conversion"],
    readingMinutes: 5,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/education/cgpa-percentage",
    relatedLabel: "CGPA & Percentage Calculator",
    blocks: [
      {
        heading: "Always check your board or university rule",
        paragraphs: [
          "Many Indian school boards multiply 10-point CGPA by 9.5, while several technical universities subtract 0.75 or 0.5 before multiplying by 10. Always check the official conversion formula printed on your marksheet before filling application forms.",
        ],
      },
    ],
  },
  {
    slug: "how-to-format-and-validate-json",
    section: "ai-tools",
    title: "How to Format, Validate and Convert JSON Safely in Your Browser",
    shortTitle: "Format & validate JSON",
    description: "Pretty-print API responses, catch trailing-comma syntax errors and convert JSON to CSV or YAML without sending tokens to a server.",
    keywords: ["format JSON", "validate JSON", "JSON to CSV browser"],
    readingMinutes: 4,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/developer/json-tools",
    relatedLabel: "DeveloperVerse JSON Tools",
    clusterId: "developer-seo",
    blocks: [
      {
        heading: "Keep sensitive payloads off external servers",
        paragraphs: [
          "API payloads often contain customer records, JWT tokens or internal keys. Using a browser-side formatter ensures your JSON never leaves your device.",
        ],
      },
    ],
  },
  {
    slug: "how-to-create-utm-tracking-link-ga4",
    section: "ai-tools",
    title: "How to Create Clean UTM Tracking Links for Google Analytics 4",
    shortTitle: "Create UTM tracking links",
    description: "Standardize utm_source, utm_medium and utm_campaign naming so GA4 reports stay clean across WhatsApp, email and ads.",
    keywords: ["UTM link builder", "GA4 UTM tags", "campaign tracking URL"],
    readingMinutes: 5,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/seo/utm-builder",
    relatedLabel: "UTM Link Builder",
    clusterId: "developer-seo",
    blocks: [
      {
        heading: "Consistent lowercase UTM naming prevents split reports",
        paragraphs: [
          "GA4 treats utm_source=Instagram and utm_source=instagram as two separate sources. Stick to lowercase, hyphenated labels and avoid placing UTM tags on internal website links.",
        ],
      },
    ],
  },
];
