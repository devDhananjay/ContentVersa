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
    description: "Remove uniform studio or paper backgrounds and replace them with transparency, white, blue or a custom color.",
    guide: "Works reliably for portraits, products and signatures shot against a uniform solid background. Complex outdoor scenes may retain background pixels around hair or edges.",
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
  "edit-pdf": {
    title: "Watermark, Number and Sign PDF",
    description: "Add a text watermark, page numbers, or a handwritten signature image. Export a copy with document properties removed if needed.",
    guide: "Preview the finished document before downloading. The visible signature image is for placement only and does not create a digital signature. The exported copy omits interactive annotations, forms and bookmarks. Removing properties does not redact page text, hidden content or embedded image data.",
  },
  "word-counter": {
    title: "Word and Character Counter",
    description: "Count words, characters, sentences, and paragraphs, estimate reading and speaking time, and change text case.",
    guide: "Reading time defaults to 200 words per minute and speaking time to 130. Adjust either rate for your audience. Character counts include punctuation and count combined characters, such as many emoji and Hindi conjuncts, as displayed units where supported by your browser. Line count follows explicit line breaks in the text.",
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
  { title: "Images to PDF", path: "/tools/images-to-pdf" },
];

export const examDocumentSources = [
  ["SSC", "https://ssc.gov.in/"],
  ["UPSC", "https://upsc.gov.in/"],
  ["IBPS", "https://www.ibps.in/"],
  ["SBI Careers", "https://sbi.co.in/web/careers"],
  ["NEET UG", "https://neet.nta.nic.in/"],
  ["JEE Main", "https://jeemain.nta.nic.in/"],
  ["CUET UG", "https://www.nta.ac.in/cuetexam"],
  ["CTET", "https://ctet.nic.in/"],
  ["UGC NET", "https://ugcnet.nta.nic.in/"],
  ["Railway Recruitment Boards", "https://www.rrbapply.gov.in/"],
  ["UP Police Recruitment", "https://uppbpb.gov.in/"],
] as const;
