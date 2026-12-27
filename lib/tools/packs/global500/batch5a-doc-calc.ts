import type { CalcToolDef } from "../../verse-types";
import { boolField, calcDef, clamp, fmtNum, n, numField, s, selField } from "./helpers";

export const global500Batch5Calc: CalcToolDef[] = [
  // PDF & Document calc tools (7)
  calcDef({
    slug: "pdf-page-count-size-estimator",
    hub: "lifestyle",
    title: "Document Page Count, Print Paper & Binding Cost Estimator",
    description: "Calculate duplex sheet count, spiral/hardcover binding cost, and total print budget for PDFs and thesis drafts.",
    keywords: ["pdf print cost calculator", "duplex pages calculator"],
    fields: [
      numField("pages", "Total PDF Pages", 120, { min: 1, max: 5000 }),
      boolField("duplex", "Double-Sided (Duplex)", true),
      numField("costPerSide", "Print Cost / Page Side", 2, { min: 0.5, step: 0.5 }),
      numField("bindingFee", "Spiral / Hardcover Binding Cost", 80, { min: 0, step: 10 }),
    ],
    compute(v) {
      const sheets = v.duplex ? Math.ceil(n(v.pages) / 2) : n(v.pages);
      const printCost = n(v.pages) * n(v.costPerSide);
      const total = printCost + n(v.bindingFee);
      return {
        metrics: [
          { label: "Total Print + Binding Cost", value: fmtNum(total, 0), highlight: true },
          { label: "Physical Paper Sheets", value: `${sheets} sheets` },
          { label: "Print Only Cost", value: fmtNum(printCost, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "a4-letter-legal-margin-calc",
    hub: "lifestyle",
    title: "Paper Size (A0–A6, Letter, Legal) & Printable Area Calculator",
    description: "Compare ISO A-series, US Letter, and Legal dimensions in mm, inches, and pixels at 72/150/300 DPI.",
    keywords: ["a4 size in pixels 300 dpi", "paper size converter"],
    fields: [
      selField("paper", "Paper Standard", "a4", [
        { label: "ISO A4 (210 × 297 mm)", value: "a4" },
        { label: "ISO A5 (148 × 210 mm)", value: "a5" },
        { label: "ISO A3 (297 × 420 mm)", value: "a3" },
        { label: "US Letter (8.5 × 11 in)", value: "letter" },
        { label: "US Legal (8.5 × 14 in)", value: "legal" },
      ]),
      numField("dpi", "Print Resolution (DPI)", 300, { min: 72, max: 1200, step: 50 }),
    ],
    compute(v) {
      const dims: Record<string, [number, number]> = {
        a4: [210, 297],
        a5: [148, 210],
        a3: [297, 420],
        letter: [215.9, 279.4],
        legal: [215.9, 355.6],
      };
      const [wMm, hMm] = dims[s(v.paper, "a4")] ?? [210, 297];
      const wIn = wMm / 25.4;
      const hIn = hMm / 25.4;
      const dpi = Math.max(72, n(v.dpi, 300));
      return {
        metrics: [
          { label: `Pixels at ${dpi} DPI`, value: `${Math.round(wIn * dpi)} × ${Math.round(hIn * dpi)} px`, highlight: true },
          { label: "Dimensions (mm)", value: `${wMm} × ${hMm} mm` },
          { label: "Dimensions (Inches)", value: `${fmtNum(wIn, 2)} × ${fmtNum(hIn, 2)} in` },
        ],
      };
    },
  }),
  calcDef({
    slug: "envelope-folding-paper-sizer",
    hub: "lifestyle",
    title: "Document & Envelope Size Compatibility Checker (C4/C5/DL/#10)",
    description: "Match A4, A5, and Letter sheets with C4, C5, C6, DL, or US #10 envelopes and fold counts.",
    keywords: ["envelope size chart a4", "dl envelope folds"],
    fields: [
      selField("sheet", "Document Sheet Size", "a4", [
        { label: "A4 (210 × 297 mm)", value: "a4" },
        { label: "A5 (148 × 210 mm)", value: "a5" },
        { label: "US Letter (8.5 × 11 in)", value: "letter" },
      ]),
      selField("fold", "Folding Style", "tri", [
        { label: "Flat (No Fold)", value: "flat" },
        { label: "Half-Fold (1 Fold)", value: "half" },
        { label: "Tri-Fold / Letter Fold (2 Folds)", value: "tri" },
      ]),
    ],
    compute(v) {
      const sheet = s(v.sheet, "a4");
      const fold = s(v.fold, "tri");
      let env = "C4 (229 × 324 mm)";
      if (sheet === "a4") env = fold === "flat" ? "C4 (229 × 324 mm)" : fold === "half" ? "C5 (162 × 229 mm)" : "DL (110 × 220 mm)";
      else if (sheet === "a5") env = fold === "flat" ? "C5 (162 × 229 mm)" : "C6 (114 × 162 mm)";
      else env = fold === "flat" ? "9 × 12 in Flat Mailer" : fold === "half" ? "6 × 9 in Booklet" : "#10 Business (4.125 × 9.5 in)";
      return {
        metrics: [
          { label: "Recommended Envelope", value: env, highlight: true },
        ],
      };
    },
  }),
  calcDef({
    slug: "postal-weight-stamp-estimator",
    hub: "lifestyle",
    title: "Document Packet Weight Estimator (Sheets + Envelope)",
    description: "Calculate exact packet weight in grams from page count, paper GSM (70/80/100 GSM), and envelope weight.",
    keywords: ["paper weight gsm calculator", "a4 sheets weight in grams"],
    fields: [
      numField("sheets", "Number of A4 Sheets", 25, { min: 1, max: 5000 }),
      numField("gsm", "Paper GSM (70 / 80 / 100)", 80, { min: 50, max: 350, step: 10 }),
      numField("envGrams", "Envelope / Folder Weight (g)", 15, { min: 0, max: 500 }),
    ],
    compute(v) {
      // A4 area = 0.06237 m²
      const perSheetG = 0.06237 * n(v.gsm, 80);
      const totalG = n(v.sheets) * perSheetG + n(v.envGrams);
      return {
        metrics: [
          { label: "Total Packet Weight", value: `${fmtNum(totalG, 1)} g`, highlight: true },
          { label: "Weight Per A4 Sheet", value: `${fmtNum(perSheetG, 2)} g` },
          { label: "Ounces", value: `${fmtNum(totalG / 28.3495, 2)} oz` },
        ],
      };
    },
  }),
  calcDef({
    slug: "document-retention-schedule",
    hub: "finance",
    title: "Personal & Tax Document Retention Period Guide",
    description: "Check recommended retention years for tax returns, bank statements, property deeds, and receipts.",
    keywords: ["tax document retention calculator", "how long to keep financial records"],
    fields: [
      selField("docType", "Document Category", "tax", [
        { label: "Income Tax Returns & ITR/W2", value: "tax" },
        { label: "Property Deeds, Sale & Loan Closure", value: "property" },
        { label: "Bank Statements & Credit Bills", value: "bank" },
        { label: "Utility Bills & Everyday Receipts", value: "bills" },
      ]),
      numField("docYear", "Document Year", 2022, { min: 1970, max: 2030 }),
    ],
    compute(v) {
      const yearsMap: Record<string, { yrs: number; note: string }> = {
        tax: { yrs: 8, note: "Keep 7–8 assessment years (India Sec 149 / IRS 7-yr audit window)." },
        property: { yrs: 99, note: "Keep permanently for chain of title & capital gains cost basis." },
        bank: { yrs: 3, note: "Keep 1–3 years unless tied to tax deductions or asset purchase." },
        bills: { yrs: 1, note: "Keep until warranty/reimbursement settles (or 1 year)." },
      };
      const info = yearsMap[s(v.docType, "tax")] ?? yearsMap.tax;
      const discardYr = info.yrs >= 99 ? "Keep Permanently" : String(Math.round(n(v.docYear, 2022)) + info.yrs);
      return {
        metrics: [
          { label: "Safe to Archive/Shred After", value: discardYr, highlight: true },
          { label: "Recommended Retention", value: info.yrs >= 99 ? "Permanent" : `${info.yrs} years` },
        ],
        note: info.note,
      };
    },
  }),
  calcDef({
    slug: "pdf-compression-target-bitrate",
    hub: "lifestyle",
    title: "PDF Scan DPI & Target File Size Estimator",
    description: "Estimate scanned PDF file size from page count, DPI (100/150/300), and color vs grayscale mode.",
    keywords: ["pdf scan size estimator", "pages to mb scanner"],
    fields: [
      numField("pages", "Scanned Pages", 20, { min: 1, max: 1000 }),
      selField("dpi", "Scan Resolution", "150", [
        { label: "100 DPI (Email / Web)", value: "100" },
        { label: "150 DPI (Standard Readable)", value: "150" },
        { label: "300 DPI (Archival / Print)", value: "300" },
      ]),
      selField("color", "Color Mode", "gray", [
        { label: "Black & White / Grayscale", value: "gray" },
        { label: "Full Color", value: "color" },
      ]),
    ],
    compute(v) {
      const kbPerPage = (Number(v.dpi ?? 150) === 300 ? 450 : Number(v.dpi ?? 150) === 150 ? 150 : 75) * (s(v.color) === "color" ? 2.2 : 1);
      const totalMb = (n(v.pages) * kbPerPage) / 1024;
      return {
        metrics: [
          { label: "Estimated PDF Size", value: `${fmtNum(totalMb, 2)} MB`, highlight: true },
          { label: "Avg Per Page", value: `${fmtNum(kbPerPage, 0)} KB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "book-spine-width-calculator",
    hub: "business",
    title: "Print Book Spine Width & Cover Bleed Calculator",
    description: "Calculate exact paperback/hardcover spine width in mm and inches from page count and paper thickness (GSM).",
    keywords: ["book spine width calculator", "kdp spine calculator"],
    fields: [
      numField("pages", "Total Interior Pages", 240, { min: 24, max: 1200, step: 2 }),
      selField("paper", "Interior Paper Type", "cream", [
        { label: "White 80 GSM (0.10 mm/sheet)", value: "white" },
        { label: "Cream 90 GSM (0.12 mm/sheet)", value: "cream" },
        { label: "Color 115 GSM (0.11 mm/sheet)", value: "color" },
      ]),
    ],
    compute(v) {
      const thickness = s(v.paper) === "cream" ? 0.12 : s(v.paper) === "color" ? 0.11 : 0.1;
      const leaves = Math.ceil(n(v.pages) / 2);
      const spineMm = leaves * thickness;
      return {
        metrics: [
          { label: "Spine Width (mm)", value: `${fmtNum(spineMm, 2)} mm`, highlight: true },
          { label: "Spine Width (Inches)", value: `${fmtNum(spineMm / 25.4, 3)} in` },
          { label: "Recommended Bleed", value: "3.175 mm (0.125 in) per edge" },
        ],
      };
    },
  }),
  calcDef({
    slug: "spine-margin-gutter-calculator",
    hub: "lifestyle",
    title: "Document Binding Gutter & Safe Margin Calculator",
    description: "Determine inner binding gutter margin based on page count and binding type (spiral, saddle, perfect bound).",
    keywords: ["book gutter margin calculator", "binding margin size"],
    fields: [
      numField("pages", "Total Pages", 180, { min: 4, max: 1500 }),
      selField("binding", "Binding Style", "perfect", [
        { label: "Perfect Bound / Paperback", value: "perfect" },
        { label: "Spiral / Wire-O", value: "spiral" },
        { label: "Saddle Stitch", value: "saddle" },
      ]),
    ],
    compute(v) {
      const p = n(v.pages, 180);
      const gutterMm = s(v.binding) === "spiral" ? 16 : s(v.binding) === "saddle" ? 10 : p > 300 ? 22 : p > 150 ? 19 : 15;
      return {
        metrics: [
          { label: "Recommended Inner Gutter", value: `${gutterMm} mm (${fmtNum(gutterMm / 25.4, 2)} in)`, highlight: true },
          { label: "Outer / Top / Bottom Margin", value: "12.7 mm (0.5 in)" },
        ],
      };
    },
  }),

  // Image & Photo calc tools (14)
  calcDef({
    slug: "aspect-ratio-resizer-calculator",
    hub: "lifestyle",
    title: "Image Aspect Ratio & Proportional Resize Calculator",
    description: "Calculate exact scaled width/height maintaining 16:9, 4:3, 1:1, 9:16, or custom aspect ratios without distortion.",
    keywords: ["aspect ratio calculator", "proportional image resize"],
    fields: [
      numField("origW", "Original Width (px)", 1920, { min: 1 }),
      numField("origH", "Original Height (px)", 1080, { min: 1 }),
      numField("newW", "Target New Width (px)", 1280, { min: 1 }),
    ],
    compute(v) {
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const w = Math.round(n(v.origW, 1920));
      const h = Math.round(n(v.origH, 1080));
      const g = gcd(w, h) || 1;
      const newH = Math.round((n(v.newW, 1280) * h) / Math.max(1, w));
      return {
        metrics: [
          { label: "Scaled Dimensions", value: `${Math.round(n(v.newW))} × ${newH} px`, highlight: true },
          { label: "Simplified Aspect Ratio", value: `${w / g}:${h / g}` },
          { label: "Decimal Ratio", value: fmtNum(w / Math.max(1, h), 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "uncompressed-bitmap-size-calc",
    hub: "lifestyle",
    title: "RAW / BMP / PNG / JPEG Image File Size Estimator",
    description: "Estimate uncompressed RGB/RGBA bitmap size and compressed JPEG/WebP size from pixel width, height, and bit depth.",
    keywords: ["image file size calculator", "raw photo size mb"],
    fields: [
      numField("w", "Width (px)", 6000, { min: 1 }),
      numField("h", "Height (px)", 4000, { min: 1 }),
      selField("bpp", "Color Depth", "24", [
        { label: "24-bit RGB (Standard)", value: "24" },
        { label: "32-bit RGBA (Alpha)", value: "32" },
        { label: "48-bit 16-bit/ch RAW", value: "48" },
      ]),
    ],
    compute(v) {
      const rawBytes = (n(v.w) * n(v.h) * Number(v.bpp ?? 24)) / 8;
      const rawMb = rawBytes / (1024 * 1024);
      return {
        metrics: [
          { label: "Uncompressed Bitmap", value: `${fmtNum(rawMb, 2)} MB`, highlight: true },
          { label: "Est. High-Qual JPEG (~10:1)", value: `${fmtNum(rawMb / 10, 2)} MB` },
          { label: "Est. WebP (~16:1)", value: `${fmtNum(rawMb / 16, 2)} MB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "golden-ratio-photo-crop-guide",
    hub: "lifestyle",
    title: "Rule of Thirds & Golden Ratio Composition Pixel Grid",
    description: "Compute exact X/Y pixel coordinates for Rule-of-Thirds and Phi (1.618) focal points on any image resolution.",
    keywords: ["rule of thirds pixel coordinates", "golden ratio crop"],
    fields: [
      numField("w", "Canvas Width (px)", 1920, { min: 10 }),
      numField("h", "Canvas Height (px)", 1080, { min: 10 }),
    ],
    compute(v) {
      const w = n(v.w, 1920), h = n(v.h, 1080);
      return {
        metrics: [
          { label: "Rule of Thirds X Lines", value: `${Math.round(w / 3)}px, ${Math.round((2 * w) / 3)}px`, highlight: true },
          { label: "Rule of Thirds Y Lines", value: `${Math.round(h / 3)}px, ${Math.round((2 * h) / 3)}px` },
          { label: "Phi Grid X (0.382 / 0.618)", value: `${Math.round(w * 0.382)}px, ${Math.round(w * 0.618)}px` },
        ],
      };
    },
  }),
  calcDef({
    slug: "camera-megapixel-sensor-calc",
    hub: "lifestyle",
    title: "Camera Megapixel, Crop Factor & Equivalent Focal Length",
    description: "Calculate 35mm full-frame equivalent focal length and aperture for APS-C, Micro Four Thirds, and 1-inch sensors.",
    keywords: ["crop factor calculator", "35mm equivalent focal length"],
    fields: [
      numField("focalMm", "Lens Focal Length (mm)", 35, { min: 4, max: 1200 }),
      numField("fStop", "Lens Aperture (f/)", 1.8, { min: 0.95, max: 32, step: 0.1 }),
      selField("crop", "Camera Sensor Format", "1.5", [
        { label: "Full Frame (1.0×)", value: "1" },
        { label: "APS-C Sony/Nikon/Fuji (1.5×)", value: "1.5" },
        { label: "APS-C Canon (1.6×)", value: "1.6" },
        { label: "Micro Four Thirds (2.0×)", value: "2" },
        { label: "1-Inch Compact (2.7×)", value: "2.7" },
      ]),
    ],
    compute(v) {
      const c = Number(v.crop ?? 1.5);
      return {
        metrics: [
          { label: "35mm Equivalent Focal Length", value: `${fmtNum(n(v.focalMm) * c, 1)} mm`, highlight: true },
          { label: "Equivalent DoF Aperture", value: `f/${fmtNum(n(v.fStop) * c, 1)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "depth-of-field-hyperfocal-calc",
    hub: "lifestyle",
    title: "Photography Depth of Field & Hyperfocal Distance Calculator",
    description: "Calculate near/far focus limits, total depth of field, and hyperfocal distance from focal length, f-stop, and distance.",
    keywords: ["depth of field calculator", "hyperfocal distance"],
    fields: [
      numField("focalMm", "Focal Length (mm)", 50, { min: 8, max: 600 }),
      numField("fStop", "Aperture (f/)", 2.8, { min: 1, max: 32, step: 0.2 }),
      numField("distM", "Subject Distance (Meters)", 3, { min: 0.3, max: 500, step: 0.5 }),
      numField("cocMm", "Circle of Confusion (0.03 FF / 0.02 APSC)", 0.03, { min: 0.005, max: 0.05, step: 0.005 }),
    ],
    compute(v) {
      const f = n(v.focalMm, 50);
      const N = n(v.fStop, 2.8);
      const c = n(v.cocMm, 0.03);
      const sMm = n(v.distM, 3) * 1000;
      const H = (f * f) / (N * c) + f;
      const nearMm = (sMm * (H - f)) / (H + sMm - 2 * f);
      const farMm = sMm < H ? (sMm * (H - f)) / (H - sMm) : Infinity;
      const dofM = Number.isFinite(farMm) ? (farMm - nearMm) / 1000 : Infinity;
      return {
        metrics: [
          { label: "Total Depth of Field", value: Number.isFinite(dofM) ? `${fmtNum(dofM, 2)} m` : "Infinite (∞)", highlight: true },
          { label: "Hyperfocal Distance", value: `${fmtNum(H / 1000, 2)} m` },
          { label: "Near Focus Limit", value: `${fmtNum(nearMm / 1000, 2)} m` },
          { label: "Far Focus Limit", value: Number.isFinite(farMm) ? `${fmtNum(farMm / 1000, 2)} m` : "∞" },
        ],
      };
    },
  }),
  calcDef({
    slug: "shutter-speed-nd-filter-calc",
    hub: "lifestyle",
    title: "ND Filter Long Exposure Shutter Speed Calculator",
    description: "Calculate new shutter speed when stacking 3-stop, 6-stop, or 10-stop Neutral Density (ND) filters.",
    keywords: ["nd filter shutter speed calculator", "10 stop nd exposure"],
    fields: [
      numField("baseDenom", "Base Shutter Speed Denominator (e.g. 125 for 1/125s)", 125, { min: 1, max: 8000 }),
      numField("stops", "ND Filter Strength (Stops, e.g. 6 or 10)", 10, { min: 1, max: 20 }),
    ],
    compute(v) {
      const baseSec = 1 / Math.max(1, n(v.baseDenom, 125));
      const stops = clamp(Math.round(n(v.stops, 10)), 0, 20);
      const newSec = baseSec * Math.pow(2, stops);
      return {
        metrics: [
          { label: "New Shutter Speed", value: newSec >= 1 ? `${fmtNum(newSec, 2)} sec` : `1/${Math.round(1 / newSec)} sec`, highlight: true },
          { label: "ND Factor", value: `ND${Math.pow(2, stops)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "timelapse-interval-frames-calc",
    hub: "media",
    title: "Time-Lapse Interval, Shot Count & Storage Calculator",
    description: "Calculate shooting interval, total RAW/JPG frames, and SD card GB required for a desired final video clip length.",
    keywords: ["timelapse interval calculator", "timelapse frames count"],
    fields: [
      numField("eventMins", "Real-World Event Duration (Minutes)", 90, { min: 1 }),
      numField("clipSec", "Desired Final Video Length (Seconds)", 15, { min: 1, max: 300 }),
      numField("fps", "Playback Frame Rate (24 / 30 / 60)", 30, { min: 12, max: 60 }),
      numField("mbPerShot", "Photo File Size (MB)", 24, { min: 1, max: 120 }),
    ],
    compute(v) {
      const totalFrames = Math.round(n(v.clipSec) * n(v.fps));
      const intervalSec = (n(v.eventMins) * 60) / Math.max(1, totalFrames);
      const storageGb = (totalFrames * n(v.mbPerShot)) / 1024;
      return {
        metrics: [
          { label: "Shooting Interval", value: `${fmtNum(intervalSec, 1)} sec/shot`, highlight: true },
          { label: "Total Photos Needed", value: fmtNum(totalFrames, 0) },
          { label: "SD Card Space", value: `${fmtNum(storageGb, 2)} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "photo-frame-mat-border-sizer",
    hub: "lifestyle",
    title: "Picture Frame, Mat Board & Wall Spacing Calculator",
    description: "Calculate mat window overlap, outer frame dimensions, and even gallery-wall nail spacing.",
    keywords: ["picture frame mat calculator", "gallery wall spacing"],
    fields: [
      numField("printW", "Print Width (Inches)", 8, { min: 2 }),
      numField("printH", "Print Height (Inches)", 10, { min: 2 }),
      numField("matWidth", "Mat Border Width (Inches)", 2, { min: 0.5, step: 0.25 }),
    ],
    compute(v) {
      const frameW = n(v.printW) + n(v.matWidth) * 2;
      const frameH = n(v.printH) + n(v.matWidth) * 2;
      return {
        metrics: [
          { label: "Required Frame Size", value: `${fmtNum(frameW, 1)} × ${fmtNum(frameH, 1)} in`, highlight: true },
          { label: "Mat Opening (with 0.25\" overlap)", value: `${fmtNum(n(v.printW) - 0.5, 2)} × ${fmtNum(n(v.printH) - 0.5, 2)} in` },
        ],
      };
    },
  }),
  calcDef({
    slug: "social-image-safe-zone-dims",
    hub: "social",
    title: "Social Media Image & Banner Exact Pixel Dimension Finder",
    description: "Look up exact recommended pixel dimensions, aspect ratios, and safe zones for Instagram, YouTube, LinkedIn, and X.",
    keywords: ["social media image dimensions", "youtube banner safe zone"],
    fields: [
      selField("platform", "Social Placement", "yt-thumb", [
        { label: "YouTube Thumbnail (16:9)", value: "yt-thumb" },
        { label: "YouTube Channel Banner", value: "yt-banner" },
        { label: "Instagram Portrait Post (4:5)", value: "ig-post" },
        { label: "Instagram Reel / TikTok / Shorts (9:16)", value: "reel" },
        { label: "LinkedIn Post / Article Cover", value: "li-post" },
      ]),
    ],
    compute(v) {
      const specs: Record<string, { dims: string; ratio: string; safe: string }> = {
        "yt-thumb": { dims: "1280 × 720 px", ratio: "16:9", safe: "Keep text away from bottom-right timestamp badge." },
        "yt-banner": { dims: "2560 × 1440 px", ratio: "16:9", safe: "Center 1546 × 423 px is visible on all devices." },
        "ig-post": { dims: "1080 × 1350 px", ratio: "4:5", safe: "Square 1080 × 1080 center shows on profile grid." },
        "reel": { dims: "1080 × 1920 px", ratio: "9:16", safe: "Leave 250px top & 380px bottom clear of UI overlays." },
        "li-post": { dims: "1200 × 627 px", ratio: "1.91:1", safe: "Keep focal subject centered for mobile crops." },
      };
      const sp = specs[s(v.platform, "yt-thumb")] ?? specs["yt-thumb"];
      return {
        metrics: [
          { label: "Recommended Dimensions", value: sp.dims, highlight: true },
          { label: "Aspect Ratio", value: sp.ratio },
        ],
        note: sp.safe,
      };
    },
  }),
  calcDef({
    slug: "image-sprite-grid-calculator",
    hub: "developer",
    title: "CSS Sprite Sheet & Texture Atlas Grid Coordinate Calculator",
    description: "Compute sprite sheet total dimensions, cell count, and CSS background-position offsets for tile grids.",
    keywords: ["sprite sheet grid calculator", "css background position offset"],
    fields: [
      numField("tileW", "Single Tile Width (px)", 64, { min: 4 }),
      numField("tileH", "Single Tile Height (px)", 64, { min: 4 }),
      numField("cols", "Grid Columns", 8, { min: 1, max: 64 }),
      numField("rows", "Grid Rows", 4, { min: 1, max: 64 }),
      numField("targetIdx", "Target Tile Index (0-based)", 10, { min: 0 }),
    ],
    compute(v) {
      const cols = Math.max(1, Math.round(n(v.cols, 8)));
      const idx = Math.max(0, Math.round(n(v.targetIdx, 10)));
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      return {
        metrics: [
          { label: "Total Sheet Size", value: `${cols * n(v.tileW)} × ${n(v.rows) * n(v.tileH)} px`, highlight: true },
          { label: `CSS Offset (Tile #${idx})`, value: `-${col * n(v.tileW)}px -${row * n(v.tileH)}px` },
        ],
      };
    },
  }),
  calcDef({
    slug: "astro-500-rule-star-trails",
    hub: "lifestyle",
    title: "Astrophotography 500-Rule & NPF Max Shutter Calculator",
    description: "Calculate maximum shutter speed before stars trail using focal length, sensor crop factor, and 500/300 rule.",
    keywords: ["500 rule astrophotography", "star trail max shutter"],
    fields: [
      numField("focalMm", "Lens Focal Length (mm)", 14, { min: 4, max: 400 }),
      numField("crop", "Sensor Crop Factor (1.0 FF / 1.5 APSC)", 1.5, { min: 1, max: 2.7, step: 0.1 }),
    ],
    compute(v) {
      const eff = n(v.focalMm, 14) * n(v.crop, 1.5);
      return {
        metrics: [
          { label: "500-Rule Max Shutter", value: `${fmtNum(500 / eff, 1)} sec`, highlight: true },
          { label: "Strict 300-Rule (Pinpoint)", value: `${fmtNum(300 / eff, 1)} sec` },
        ],
      };
    },
  }),
  calcDef({
    slug: "scanner-dpi-print-enlargement",
    hub: "lifestyle",
    title: "Photo Scan DPI for Enlargement Calculator",
    description: "Calculate required scanner DPI when digitizing old 4x6 prints or 35mm negatives for larger poster prints.",
    keywords: ["scan dpi enlargement calculator", "photo enlargement dpi"],
    fields: [
      numField("origIn", "Original Photo Width (Inches)", 4, { min: 0.5, step: 0.5 }),
      numField("targetIn", "Desired Print Width (Inches)", 16, { min: 1, step: 1 }),
      numField("printDpi", "Target Print Quality (DPI)", 300, { min: 150, max: 600 }),
    ],
    compute(v) {
      const scanDpi = (n(v.targetIn) / Math.max(0.25, n(v.origIn))) * n(v.printDpi);
      return {
        metrics: [
          { label: "Required Scanner DPI", value: `${Math.ceil(scanDpi)} DPI`, highlight: true },
          { label: "Enlargement Factor", value: `${fmtNum(n(v.targetIn) / Math.max(0.25, n(v.origIn)), 1)}×` },
        ],
      };
    },
  }),
  calcDef({
    slug: "led-video-wall-pixel-pitch",
    hub: "media",
    title: "LED Screen / Billboard Resolution & Pixel Pitch Calculator",
    description: "Calculate total pixel resolution, aspect ratio, and minimum viewing distance for P2.5/P3/P4/P10 LED walls.",
    keywords: ["led wall pixel calculator", "pixel pitch viewing distance"],
    fields: [
      numField("widthM", "Screen Width (Meters)", 4, { min: 0.5, step: 0.5 }),
      numField("heightM", "Screen Height (Meters)", 2.25, { min: 0.5, step: 0.25 }),
      numField("pitchMm", "Pixel Pitch (mm, e.g. 2.5 or 4)", 2.5, { min: 0.9, max: 20, step: 0.5 }),
    ],
    compute(v) {
      const pxW = Math.round((n(v.widthM) * 1000) / Math.max(0.5, n(v.pitchMm)));
      const pxH = Math.round((n(v.heightM) * 1000) / Math.max(0.5, n(v.pitchMm)));
      return {
        metrics: [
          { label: "Total LED Resolution", value: `${pxW} × ${pxH} px`, highlight: true },
          { label: "Optimal Min Viewing Distance", value: `${fmtNum(n(v.pitchMm), 1)} meters` },
        ],
      };
    },
  }),
  calcDef({
    slug: "css-aspect-ratio-padding-box",
    hub: "developer",
    title: "Image Container Aspect-Ratio & CSS Box Helper",
    description: "Generate modern CSS aspect-ratio and legacy padding-top percentage hacks to prevent CLS layout shifts.",
    keywords: ["css aspect ratio padding calculator", "prevent cls image box"],
    fields: [
      numField("w", "Width", 16, { min: 1 }),
      numField("h", "Height", 9, { min: 1 }),
    ],
    compute(v) {
      const pad = (n(v.h) / Math.max(1, n(v.w))) * 100;
      return {
        metrics: [
          { label: "Modern CSS", value: `aspect-ratio: ${n(v.w)} / ${n(v.h)};`, highlight: true },
          { label: "Legacy padding-top %", value: `${fmtNum(pad, 4)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "golden-spiral-canvas-layout",
    hub: "lifestyle",
    title: "Canvas Print Wrap & Gallery Bleed Margin Calculator",
    description: "Calculate total file dimensions including 1.5-inch or 2-inch mirror/gallery wrap bleed for stretched canvas prints.",
    keywords: ["canvas wrap bleed calculator", "gallery wrap pixel dimensions"],
    fields: [
      numField("faceW", "Front Face Width (Inches)", 24, { min: 4 }),
      numField("faceH", "Front Face Height (Inches)", 16, { min: 4 }),
      numField("barDepth", "Stretcher Bar Depth (Inches)", 1.5, { min: 0.5, max: 3, step: 0.25 }),
      numField("dpi", "Print DPI", 150, { min: 72, max: 300 }),
    ],
    compute(v) {
      const totW = n(v.faceW) + n(v.barDepth) * 2;
      const totH = n(v.faceH) + n(v.barDepth) * 2;
      return {
        metrics: [
          { label: "Total File Size (Inches)", value: `${fmtNum(totW, 1)} × ${fmtNum(totH, 1)} in`, highlight: true },
          { label: "Pixel Dimensions", value: `${Math.round(totW * n(v.dpi))} × ${Math.round(totH * n(v.dpi))} px` },
        ],
      };
    },
  }),
];
