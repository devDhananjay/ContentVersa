import type { GuideArticle } from "./registry";

export const PRIORITY_WORKFLOW_GUIDES: GuideArticle[] = [
  {
    slug: "fix-pdf-rejected-by-online-form",
    section: "jobs",
    title: "How to Fix a PDF Rejected by an Online Application Form",
    shortTitle: "Fix a rejected PDF upload",
    description: "Check the file size, password, page order and readability of an application PDF before trying the upload again.",
    keywords: ["PDF rejected by online form", "application PDF upload failed", "reduce PDF size for application"],
    readingMinutes: 4,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/compress-pdf",
    relatedLabel: "Compress your PDF",
    blocks: [
      {
        heading: "Write down what the portal asks for",
        paragraphs: [
          "Copy the accepted format, maximum size and any page instructions from the upload screen. Check which document belongs in the box. An application can require separate files for identification and proof of education even when each box accepts PDFs.",
          "Open your file before changing it. Check every page on your phone, including the last page. If the file opens with a password and the portal asks for an unlocked copy, export an unlocked copy from the original application or ask the issuer for one.",
        ],
      },
      {
        heading: "Make one change at a time",
        paragraphs: [
          "If the notice sets a 500 KB cap, choose a target below it, such as 450 KB. Check the downloaded file size. If the compressor reports that it missed the target, try a fresh scan with a lower resolution or use grayscale when colour is optional. Read the smallest printed text again before uploading.",
          "If the portal asks for a simple filename, try a short name such as marksheet.pdf. Keep the source PDF in a separate folder. Renaming a photo to end in .pdf leaves its format unchanged, so export it as a PDF first.",
        ],
      },
      {
        heading: "Confirm the uploaded copy",
        paragraphs: [
          "Use the preview or download link on the application to verify that you uploaded the right file and that the final page is present. Save the acknowledgement after submission. If a compliant file still fails, record the portal's exact error and ask its helpdesk without attaching identity documents unless the official instructions require them.",
        ],
      },
    ],
  },
  {
    slug: "reconcile-marketplace-settlement-csv",
    section: "money",
    title: "How to Reconcile a Marketplace Settlement CSV With Your Bank Deposit",
    shortTitle: "Reconcile a seller settlement CSV",
    description: "Use settlement IDs, posted adjustments and bank credits to investigate a payout difference before opening a marketplace support case.",
    keywords: ["marketplace settlement reconciliation", "seller payout mismatch", "reconcile settlement CSV"],
    readingMinutes: 5,
    updatedLabel: "Dec 2026",
    relatedHref: "/tools/business/marketplace-seller-payout",
    relatedLabel: "Open Seller Payout Check",
    blocks: [
      {
        heading: "Match a single settlement before comparing orders",
        paragraphs: [
          "Download the settlement export for one payout ID. Keep the original CSV intact and note the currency, payout date and bank reference if shown. Match it to the corresponding bank credit. Several payouts can post on the same day, so use the reference and amount together.",
          "Keep settlement dates separate from order dates. A return for an earlier order can appear as a deduction in the current payout. Keep its order ID and the payout ID together so you can find it in both reports.",
        ],
      },
      {
        heading: "Rebuild the net amount with the signs from the export",
        paragraphs: [
          "For example, a settlement with ₹10,000 in sales credits, ₹1,200 in fee deductions, ₹400 in return deductions and a ₹100 adjustment credit totals ₹8,500. If your matched bank credit is ₹8,300, record a ₹200 difference and check the next settlement, payment status and adjustment details.",
          "Use the payout checker to flag rows for review and export a working copy. Check that the tool matched the intended amount and order ID fields. Treat estimates based on your own fee assumptions as a separate comparison against the amounts the marketplace actually posted.",
        ],
      },
      {
        heading: "Give support enough detail to trace the difference",
        paragraphs: [
          "Record the payout ID, the order or adjustment IDs, the expected amount, the amount credited and the difference. Attach only the rows relevant to your case through the official support channel. When the case closes, record the resolution and check whether any promised adjustment appears in the next settlement.",
        ],
      },
    ],
  },
  {
    slug: "compare-jeweller-quotes-by-line-item",
    section: "money",
    title: "How to Compare Two Gold Jewellery Quotes Line by Line",
    shortTitle: "Compare two jeweller quotes",
    description: "Put two jewellery estimates on the same basis using net gold weight, purity, making charges, stone costs and the final payable amount.",
    keywords: ["compare jeweller quotes", "compare gold jewellery making charges", "jewellery quote breakdown"],
    readingMinutes: 4,
    updatedLabel: "Dec 2026",
    relatedHref: "/goldverse/calculators/compare-jeweller-quotes",
    relatedLabel: "Compare jeweller quotes",
    blocks: [
      {
        heading: "Ask for the same breakdown from both shops",
        paragraphs: [
          "Request the quote date, purity, net gold weight, rate per gram, making charges, listed stone or other charges, discounts and final payable amount. If the shop gives only the gross weight, ask how much of it is gold before comparing the metal cost.",
          "For a like-for-like comparison, use pieces with the same purity and roughly the same net gold weight. If weights differ, compare the design and weight directly before treating a lower total as a saving.",
        ],
      },
      {
        heading: "Convert each making charge into rupees",
        paragraphs: [
          "For a hypothetical 10 g item at ₹6,000 per gram, the gold value is ₹60,000. An 8% making charge comes to ₹4,800 and a ₹450 per gram making charge comes to ₹4,500. Use the amount each jeweller says the percentage applies to, then enter the other line items printed on each estimate.",
          "Keep the percentage and its rupee amount on the same line so you can check the arithmetic. Compare the written final totals after any taxes and discounts shown by each shop.",
        ],
      },
      {
        heading: "Save the quotes before deciding",
        paragraphs: [
          "Check whether each figure has an expiry date. Ask for written exchange, repair or buyback terms if those matter to you. Save the final invoice and compare its purity, weight and charges with the estimate you agreed to.",
        ],
      },
    ],
  },
];
