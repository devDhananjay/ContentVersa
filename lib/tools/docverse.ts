export const DOCVERSE_PATH = "/tools/docverse";

export const docverseTools = {
  "compress-image": {
    title: "Compress Image to KB",
    description: "Compress JPG, PNG or WebP images to a custom file-size limit. Process multiple images and compare the original and output sizes.",
    guide: "Choose the maximum size per image. JPG and WebP can trade image quality for smaller files. PNG keeps transparency and may need fewer pixels to meet a tight limit. Outputs are still images. Check the preview and dimensions before submitting a compressed photo to a form.",
  },
  "resize-image": {
    title: "Resize Image",
    description: "Resize photos in pixels, centimetres or inches. Crop to fill, fit with padding, or stretch to an exact output size.",
    guide: "Use pixels for web forms. When a source specifies centimetres or inches, enter its DPI to calculate the equivalent pixel dimensions. The DPI field controls this conversion. Browser image exports may store different print-resolution metadata.",
  },
  "edit-image": {
    title: "Edit, Watermark, Blur and Convert Image",
    description: "Rotate, flip, blur, add watermarks, adjust brightness and contrast, set print DPI, and convert JPG, PNG, WebP, SVG or BMP in your browser.",
    guide: "Flips use the original image axes before rotation. Background color fills transparent areas. JPG requires a solid background, so transparent areas are white unless you choose a color. Re-encoding redraws the image and strips original EXIF metadata. Optional DPI embeds JFIF/pHYs print metadata for JPG and PNG.",
  },
  "crop-image": {
    title: "Crop and Aspect Ratio Converter",
    description: "Visually crop photos to custom ratios (1:1, 4:3, 16:9, 3:4, 4:5, Passport) or free dimensions in your browser.",
    guide: "Choose an aspect ratio preset or keep it free, drag and zoom the frame to position your subject, and export in JPG, PNG or WebP.",
  },
  "remove-background": {
    title: "Image Background Remover and Color Changer",
    description: "Remove textured or solid backgrounds from product photos, portraits and signatures. Download a transparent PNG or choose a replacement color.",
    guide: "Use Detect subject for photos with a textured background. Choose Solid color for uniform backdrops and adjust tolerance. Check the preview around fine edges before downloading.",
  },
  "redact-image": {
    title: "Permanent Image & Document Redactor",
    description: "Draw solid redaction boxes over sensitive ID numbers, faces or text on images and export a flattened PNG with EXIF stripped.",
    guide: "Drag rectangles over sensitive areas and click Permanently redact image. Because the output is re-encoded as a flat PNG raster, underlying pixels and EXIF metadata are irreversibly removed. Vector PDF redaction is not offered because PDF boxes without rasterization/content scrubbing leave underlying text recoverable.",
  },
  "image-collage": {
    title: "Image Collage Maker",
    description: "Combine 2 to 6 photos into a clean grid or strip collage with customizable spacing and background color.",
    guide: "Select 2 to 6 JPG, PNG or WebP files, pick a grid or strip layout, adjust the spacing and download a single combined JPG.",
  },
  "scan-to-pdf": {
    title: "Document Scanner to PDF",
    description: "Turn document or receipt photos into a clean, enhanced multi-page A4 PDF right in your browser.",
    guide: "Upload one or more photos of pages, choose Enhanced or Black & White scan tone to improve readability, and download an A4 PDF.",
  },
  "pdf-text-extract": {
    title: "PDF Text Extractor",
    description: "Extract selectable plain text from unlocked PDF files and copy or download as a .txt file.",
    guide: "Works on digital PDFs that contain embedded text. Scanned image-only PDFs without an embedded text layer require OCR and cannot be extracted here. Files are processed in memory and never saved.",
  },
  "image-base64": {
    title: "Image and Base64 Converter",
    description: "Turn a JPG, PNG or WebP image into a Base64 data URL, or recover an image from Base64 text.",
    guide: "Choose a file up to 3 MB or paste Base64 including or excluding its data URL prefix. Converting changes the representation and preserves the original image bytes, including embedded metadata. The converter does not sanitize images or convert executable formats.",
  },
  "compress-image-10kb": {
    title: "Compress Image to 10 KB",
    description: "Compress signatures and small portal photos to 10 KB or under in your browser with automatic quality scaling.",
    guide: "Upload JPG, PNG or WebP images. Target is pre-set to 10 KB; dimensions adjust only if needed to fit under 10 KB.",
  },
  "compress-image-20kb": {
    title: "Compress Image to 20 KB",
    description: "Compress photos and signatures to 20 KB or under for SSC, UPSC, banking and government exam forms.",
    guide: "Upload JPG, PNG or WebP images. Target is pre-set to 20 KB with iterative quality and dimension scaling, and batch ZIP download for multiple images.",
  },
  "compress-image-30kb": {
    title: "Compress Image to 30 KB",
    description: "Compress photographs and scanned certificates to 30 KB or under locally without uploading files.",
    guide: "Upload one or up to 15 images. Output reports the exact achieved KB size and percentage saved.",
  },
  "compress-image-50kb": {
    title: "Compress Image to 50 KB",
    description: "Compress passport photos and documents to 50 KB or under locally in your browser with preview and ZIP export.",
    guide: "Upload one or up to 15 images. Output is verified against the 50 KB ceiling before download.",
  },
  "compress-image-100kb": {
    title: "Compress Image to 100 KB",
    description: "Compress photos, PAN/ID scans and application documents to 100 KB or under in your browser.",
    guide: "Upload JPG, PNG or WebP images up to 15 at a time and download individually or as a ZIP.",
  },
  "compress-image-200kb": {
    title: "Compress Image to 200 KB",
    description: "Compress high-clarity photos and exam documents under 200 KB (common UPSC & university upload limit).",
    guide: "Target is pre-set to 200 KB. Check preview sharpness and dimensions before submitting.",
  },
  "compress-image-500kb": {
    title: "Compress Image to 500 KB",
    description: "Compress large camera photos or scanned mark-sheets under 500 KB locally on your device.",
    guide: "Ideal for scholarship, passport and university portals with a 500 KB image cap.",
  },
  "heic-to-jpg": {
    title: "HEIC to JPG Converter",
    description: "Convert iPhone HEIC photos (plus BMP/TIFF/PNG) to standard JPG in supported browsers locally.",
    guide: "Safari and macOS browsers decode HEIC natively. If your browser lacks HEIC codec support, export as JPG from Photos or use PNG/WebP/JPG inputs.",
  },
  "bulk-image-resizer": {
    title: "Bulk Image Resizer (ZIP Export)",
    description: "Resize up to 15 images at once in pixels, cm, mm or inches and download all resized files in one ZIP.",
    guide: "Choose your target dimensions and fit mode, process up to 15 photos locally, and click Download all as ZIP.",
  },
  "stamp-size-photo": {
    title: "Stamp Size Photo Maker (2×2.5 cm & Print Sheet)",
    description: "Create 2.0 × 2.5 cm Indian stamp-size photos with optional name/date caption and A4 or 4×6 printable sheets.",
    guide: "Pre-configured to 2.0 × 2.5 cm at 300 DPI. Adjust width/height if your application asks for 2.5 × 3.0 cm.",
  },
  "signature-background-cleaner": {
    title: "Signature Background Cleaner",
    description: "Remove paper shadows and gray tint from pen signatures, boost ink contrast and export pure white or transparent PNG/JPG.",
    guide: "Adjust the paper whiten threshold and ink contrast sliders until background lines disappear while keeping signature strokes crisp.",
  },
  "id-card-print-layout": {
    title: "ID Card Print Layout Generator (A4 & 4×6)",
    description: "Place front and back ID card scans at true CR80 size (85.6 × 54 mm) onto a printable A4 or 4×6 PDF sheet.",
    guide: "Upload cropped front and optional back images, generate the PDF, and print at 100% / Actual Size.",
  },
  "aadhaar-masking": {
    title: "Aadhaar Masking & ID Redaction Utility",
    description: "Mask the first 8 digits of your Aadhaar card or hide sensitive ID details locally in your browser with EXIF stripped.",
    guide: "Drag black boxes over the first 8 digits and QR code if required. Files stay on your device and export as flattened PNG.",
  },
  "jpg-to-png": {
    title: "JPG to PNG Converter",
    description: "Convert JPEG images to lossless PNG format in your browser with EXIF metadata stripped.",
    guide: "Select up to 10 JPG files to convert to PNG locally without server uploads.",
  },
  "png-to-jpg": {
    title: "PNG to JPG Converter",
    description: "Convert PNG images to lightweight JPG format with adjustable quality and white transparency fill.",
    guide: "Transparent PNG pixels are filled with white before JPG encoding.",
  },
  "jpg-to-webp": {
    title: "JPG to WebP Converter",
    description: "Convert JPEG photos to modern smaller WebP images for faster websites and lower bandwidth.",
    guide: "Convert up to 10 JPGs to WebP locally and download individually or as a ZIP archive.",
  },
  "webp-to-jpg": {
    title: "WebP to JPG Converter",
    description: "Convert WebP images to universally compatible JPG files right in your browser.",
    guide: "Useful when portals or apps do not accept .webp uploads.",
  },
  "svg-to-png": {
    title: "SVG to PNG Converter",
    description: "Render sanitized SVG vector graphics into crisp PNG raster images locally in your browser.",
    guide: "Scripts and foreignObjects inside SVGs are rejected for safety. Output PNG preserves transparency.",
  },
  "image-exif-metadata": {
    title: "Image EXIF Metadata Viewer & Remover",
    description: "Inspect embedded camera, software and GPS location metadata in JPG/PNG photos and export a clean stripped copy.",
    guide: "Runs 100% locally in your browser. Re-encoding strips EXIF, XMP and GPS tags before you share photos online.",
  },
  "image-color-palette": {
    title: "Image Color Picker & Palette Extractor",
    description: "Click any pixel on an image to copy HEX, RGB and HSL values and extract the top 8 dominant palette colors.",
    guide: "Upload JPG, PNG, WebP or SVG, inspect pixel colors or copy palette swatches in one click.",
  },
  "pixelate-image": {
    title: "Pixelate Image Tool",
    description: "Pixelate images with adjustable block size to obscure faces, license plates or private details before sharing.",
    guide: "Adjust block size and download the flattened pixelized JPG, PNG or WebP.",
  },
  "grayscale-dpi-aspect": {
    title: "Grayscale, DPI Metadata & Aspect Ratio Tool",
    description: "Convert images to grayscale (B&W), embed 300+ print DPI metadata, and calculate simplified image aspect ratios.",
    guide: "Set your print DPI and download grayscale JPG/PNG/WebP locally.",
  },
  "passport-photo": {
    title: "Passport Photo Maker",
    description: "Crop a portrait to custom dimensions and download a JPG or a printable A4 sheet at the selected physical size.",
    guide: "Enter the photo dimensions from your application instructions. Adjust the crop and compare the preview with the face position and background rules in the notice. An optional caption adds the name and date inside the selected dimensions. For the A4 sheet, select Actual size or 100% in the print dialog and measure a print before submitting.",
  },
  "resize-signature": {
    title: "Resize Signature",
    description: "Fit a signature into exact pixel dimensions, add white padding and check the required file-size range.",
    guide: "Start with a tightly cropped, legible signature on white paper. Use the pixel dimensions and file-size limits from the official notice. Very small size limits can be incompatible with fixed dimensions. Check the preview and status before uploading.",
  },
  "signature-cropper": {
    title: "Signature Cropper",
    description: "Crop a scanned signature tightly from plain paper before resizing or cleaning the background in your browser.",
    guide: "Upload your full page or phone photo containing your signature, crop tightly around the ink strokes, and export.",
  },
  "photo-signature-merge": {
    title: "Combine Photo and Signature",
    description: "Place a portrait and signature in one JPG image with a preview.",
    guide: "Choose a tightly cropped signature and a portrait. The tool places the signature below the photo without stretching it. Only submit a combined file if your notice or upload form asks for one.",
  },
  "exam-documents": {
    title: "Exam Photo and Signature Preparation",
    description: "Use your current exam notice to prepare a photo and signature with the right dimensions, file type and file size.",
    guide: "Open the notification and any corrigenda for your exact exam cycle. Record the photo and signature requirements separately, including the required file type, dimensions, minimum and maximum sizes, and background. Resize to the required dimensions first. If file size is too high, use an adjustment that preserves any mandatory dimensions, then verify both dimensions and file size again.",
  },
  "organize-pdf": {
    title: "Organize PDF Pages",
    description: "Reorder, rotate, remove or extract selected pages from a PDF in your browser.",
    guide: "The list shows each page's original number. Move pages up or down, rotate them in 90-degree increments, or skip unwanted pages before exporting. For documents with forms, links, or annotations you need to retain, keep the original file. The exported copy contains page content and omits interactive annotations and document-level bookmarks.",
  },
  "rotate-pdf": {
    title: "Rotate PDF Pages",
    description: "Rotate individual or all pages of a PDF clockwise by 90°, 180° or 270° locally in your browser.",
    guide: "Upload an unlocked PDF, click Rotate on any page, and download the updated PDF.",
  },
  "remove-pdf-pages": {
    title: "Remove PDF Pages",
    description: "Delete unwanted pages from a PDF document locally without uploading files to any server.",
    guide: "Untick the pages you want to remove and export a clean PDF with the remaining pages.",
  },
  "extract-pdf-pages": {
    title: "Extract PDF Pages",
    description: "Pick specific pages from a multi-page PDF and save them as a separate PDF in your browser.",
    guide: "Keep only the pages you want to extract, adjust their order if needed, and download the new PDF.",
  },
  "edit-pdf": {
    title: "Watermark, Number and Sign PDF",
    description: "Add a text watermark, page numbers, or a handwritten signature image. Export a copy with document properties removed if needed.",
    guide: "Preview the finished document before downloading. The visible signature image is for placement only and does not create a digital signature. The exported copy omits interactive annotations, forms and bookmarks. Removing properties does not redact page text, hidden content or embedded image data.",
  },
  "pdf-page-numbers": {
    title: "Add Page Numbers to PDF",
    description: "Insert sequential page numbers onto every page of an unlocked PDF locally in your browser.",
    guide: "Upload your PDF, enable page numbers, choose the starting number, and export.",
  },
  "pdf-watermark": {
    title: "Add Watermark to PDF",
    description: "Stamp a custom diagonal or text watermark across all pages of a PDF on your device.",
    guide: "Enter your watermark text (such as CONFIDENTIAL or DRAFT) and download the watermarked PDF.",
  },
  "pdf-preview": {
    title: "PDF Preview & Page Dimension Inspector",
    description: "Preview a local PDF, inspect page count, page size in millimetres and metadata without uploading.",
    guide: "Choose any unlocked PDF to view its dimensions, title/author metadata, and inline page preview.",
  },
  "word-counter": {
    title: "Word and Character Counter",
    description: "Count words, characters, sentences, and paragraphs, estimate reading and speaking time, and change text case.",
    guide: "Reading time defaults to 200 words per minute and speaking time to 130. Adjust either rate for your audience. Character counts include punctuation and count combined characters, such as many emoji and Hindi conjuncts, as displayed units where supported by your browser. Line count follows explicit line breaks in the text.",
  },
  "text-to-pdf": {
    title: "Text to PDF Converter",
    description: "Convert plain text or notes into a clean A4 or Letter PDF locally in your browser with title and custom font size.",
    guide: "Paste your text, choose A4 or US Letter page size, and download your generated PDF without uploading text to any server.",
  },
  "pdf-metadata-size": {
    title: "PDF Metadata Editor & Page Size Converter",
    description: "Inspect, edit or strip PDF Title/Author/Subject metadata and convert PDF pages to standard A4, Letter or Legal dimensions.",
    guide: "Open an unlocked PDF, update or clear document metadata, optionally standardize page dimensions, and export locally.",
  },
  "pdf-form-filler": {
    title: "Fill PDF Forms (AcroForm)",
    description: "Fill interactive PDF text fields and checkboxes locally in your browser and optionally flatten before downloading.",
    guide: "Works on PDFs containing interactive AcroForm fields. For flat non-fillable PDFs, use Watermark, Number and Sign PDF.",
  },
  "compare-pdfs": {
    title: "Compare Two PDFs",
    description: "Extract selectable text from two PDF documents and inspect added or removed lines side by side.",
    guide: "Works on digital PDFs containing selectable embedded text. Scanned image-only PDFs require OCR.",
  },
  "document-validator": {
    title: "Exam Document Size & Dimension Validator",
    description: "Check whether your JPG, PNG, WebP or PDF matches exact KB file-size limits and pixel dimensions before uploading to an exam portal.",
    guide: "Enter the minimum/maximum KB and required width/height from your official notification to verify compliance locally.",
  },
  "handwritten-declaration-resizer": {
    title: "Handwritten Declaration Resizer",
    description: "Prepare scanned handwritten declarations (white paper, black ink) to custom pixel dimensions and KB size limits for bank/govt exams.",
    guide: "Check your IBPS/SBI/govt exam notification for exact dimensions (commonly 800×400 px, 50–100 KB JPG) and confirm preview clarity before upload.",
  },
  "thumb-impression-resizer": {
    title: "Left Thumb Impression Resizer",
    description: "Resize and compress scanned thumb impression images to exact pixel dimensions and KB size ranges in your browser.",
    guide: "Scan on plain white paper and verify dimensions/KB against your official application instructions.",
  },
} as const;

export type DocverseTool = keyof typeof docverseTools;

export function isDocverseTool(slug: string): slug is DocverseTool {
  return Object.hasOwn(docverseTools, slug);
}

export const existingPdfTools = [
  { title: "Merge PDF", path: "/tools/merge-pdf" },
  { title: "Split PDF", path: "/tools/split-pdf" },
  { title: "Compress PDF", path: "/tools/compress-pdf" },
  { title: "Photo to PDF Converter", path: "/tools/images-to-pdf" },
];

export const examDocumentSources = [
  ["SSC (OTR requires Live Webcam/App Photo + Signature upload)", "https://ssc.gov.in/", "Live photo capture on portal"],
  ["UPSC (OTR/CAF Live Photo + Photo/Signature upload)", "https://upsc.gov.in/", "Live photo + upload rules"],
  ["IBPS (PO / Clerk / RRB)", "https://www.ibps.in/", "Photo, signature, thumb & declaration"],
  ["SBI Careers (PO / Clerk)", "https://sbi.co.in/web/careers", "Photo, signature, thumb & declaration"],
  ["NEET UG (NTA)", "https://neet.nta.nic.in/", "Passport & postcard photo + live photo check"],
  ["JEE Main (NTA)", "https://jeemain.nta.nic.in/", "Notice-specific photo & signature"],
  ["CUET UG (NTA)", "https://www.nta.ac.in/cuetexam", "Notice-specific photo & signature"],
  ["CTET (CBSE)", "https://ctet.nic.in/", "Notice-specific photo & signature"],
  ["UGC NET (NTA)", "https://ugcnet.nta.nic.in/", "Notice-specific photo & signature"],
  ["Railway Recruitment Boards (RRB)", "https://www.rrbapply.gov.in/", "Notice-specific photo & signature"],
  ["UP Police Recruitment", "https://uppbpb.gov.in/", "Notice-specific photo & signature"],
] as const;
