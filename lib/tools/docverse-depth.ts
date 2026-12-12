import type { ToolGuide } from "@/lib/tools/tool-guide-types";

/**
 * Extra on-page copy for high-intent DocVerse tools.
 * FAQs stay in DOCVERSE_SEO so the tool page does not render two FAQ blocks.
 */
export const DOCVERSE_DEPTH: Partial<Record<string, ToolGuide>> = {
  "compress-image": {
    intro:
      "Use this compressor when the form names a file size that is not one of the fixed 10, 20, 30, 50, 100, 200, or 500 KB pages. You set the ceiling in kilobytes, the tool reduces JPG, PNG, or WebP on this device, and you compare the original size with the result before you download.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Read the upload rule and type that maximum KB. Add one image or a small batch. JPG and WebP drop quality first. PNG keeps transparency, so a tight cap may shrink the pixel size instead.",
          "Read the achieved size on the result. If it is still over the cap, the dimensions may already be as small as the tool will go. If the notice also fixes width and height, resize to those pixels on the resize tool, then come back and compress only if the file is still too heavy.",
        ],
      },
      {
        heading: "Portal limits change",
        paragraphs: [
          "SSC, state PSCs, banks, universities, and passport steps publish their own minimum and maximum, and a corrigendum can replace last year’s number. Do not assume 20 KB or 50 KB because a search result said so. A file under the maximum can still fail if it is below the minimum or in the wrong format.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Zoom the eyes, text, and signature strokes. If the face is soft, raise the KB target to what the notice allows rather than forcing a smaller file. Batch ZIP is for several images with the same cap, not for mixing a photo and a signature that have different rules.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Compression runs in the browser. The original file is not replaced until you save the download. Do not compress Aadhaar or other ID scans on a shared computer.",
        ],
      },
    ],
    examples: [
      {
        title: "A notice that says 80 KB",
        body: "There is no 80 KB preset page. Enter 80 here, export JPG if the form wants JPG, and check both the reported size and the pixel size. If the form says 20–50 KB instead, switch to the 50 KB page only after you confirm you are not below the minimum.",
      },
      {
        title: "A PNG logo that must stay transparent",
        body: "PNG will not shrink like a photo. If the cap is tight, expect fewer pixels. If the portal wants a flat JPG anyway, convert to JPG first so the white background is explicit.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/compress-image-20kb", label: "Preset: 20 KB" },
      { href: "/tools/docverse/compress-image-50kb", label: "Preset: 50 KB" },
      { href: "/tools/docverse/resize-image", label: "Resize in pixels first" },
      { href: "/tools/docverse/passport-photo", label: "Passport size crop" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "compress-image-20kb": {
    intro:
      "This page starts at a 20 KB ceiling for people searching “compress photo to 20 KB” or फोटो 20 केबी, a size that has appeared on many SSC, state, and bank upload screens. The target is preset. You still have to match the pixel size, JPG rule, and minimum size in the notification for your exam cycle.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Add a JPG, PNG, or WebP portrait or signature. The tool lowers quality, then dimensions only if the file is still over 20 KB. Download one file or a ZIP if you prepared several images that truly share this cap.",
          "Open the result and read the kilobytes shown. If your notice says “20 KB to 50 KB”, a 12 KB file can be rejected. Use the custom compressor or the 50 KB page and aim inside the range, not merely under 20.",
        ],
      },
      {
        heading: "What 20 KB does not guarantee",
        paragraphs: [
          "Boards change the cap by post and year. Some want 20 KB for the signature and a different cap for the photograph. Some want a live camera capture on the portal, which this tool cannot do. UPSC and university forms often allow a larger file. Follow the PDF you downloaded for this application, including any corrigendum.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "A 20 KB colour portrait from a 12 megapixel phone will look softer. Crop to the face first so bytes are not wasted on a room. If the notice fixes pixels, set those pixels before you compress. Illegible text on a certificate means 20 KB is the wrong tool for that scan.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The image stays on this device. Nothing is stored as your exam photo. Upload the download only on the official application site.",
        ],
      },
    ],
    examples: [
      {
        title: "फोटो 20 केबी for a state form",
        body: "Export the camera roll to JPG, run it here, and check the preview at full size. If the form also says 200×230 pixels or similar, resize to that box first. The 20 KB step only addresses weight.",
      },
      {
        title: "Signature versus photograph",
        body: "If the signature cap is 10 KB and the photo cap is 20 KB, do not send both through this page. Use the 10 KB compressor for the signature and keep this page for the portrait.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/compress-image", label: "Custom KB compressor" },
      { href: "/tools/docverse/compress-image-10kb", label: "Compress to 10 KB" },
      { href: "/tools/docverse/compress-image-50kb", label: "Compress to 50 KB" },
      { href: "/tools/docverse/exam-documents", label: "Exam photo and signature desk" },
      { href: "/tools/docverse/resize-signature", label: "Resize signature" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "compress-image-50kb": {
    intro:
      "This preset aims at 50 KB or under, a ceiling often searched for passport-style photos, SSC documents, and other government uploads. The page checks the result against that ceiling before you download. Your form may want a band, such as 20–50 KB, or a different number entirely.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Upload the JPG, PNG, or WebP. The tool reduces it on this device and shows the size you actually got. Download only after the face or the document text is still clear.",
          "If you need a passport crop as well as a weight limit, crop on the passport photo tool first, then compress here if the JPG is still over the cap in the instructions.",
        ],
      },
      {
        heading: "Limits that move",
        paragraphs: [
          "A 50 KB maximum has been used by some application portals and is the wrong target for others that want 20 KB, 100 KB, or 200 KB. Passport Seva and exam boards publish their own range and can revise it. Too small is a failure mode: if the notice sets a minimum, do not keep compressing until the file falls below it.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Photographs usually survive 50 KB better than 20 KB, but a full-page scan of a marksheet may not. Prefer a PDF scan for multi-page documents when the portal allows PDF. For a face photo, fill the frame with the head and shoulders the notice describes so the file is not mostly background.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Processing is local. A passport or ID image should be downloaded and then uploaded by you on the official site. Clear the browser download folder on a shared machine.",
        ],
      },
    ],
    examples: [
      {
        title: "Passport photo that is 400 KB after cropping",
        body: "Crop to the size in the passport or form instructions, then open this 50 KB page only if that instruction caps the file at 50 KB. If the official page allows 200 KB or more, use the matching preset so the face stays sharper.",
      },
      {
        title: "फोटो 50 केबी with a minimum",
        body: "When the notice says between 20 KB and 50 KB, stop when the result sits inside the band. A 9 KB file meets “under 50” and still fails the minimum.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/compress-image-20kb", label: "Compress to 20 KB" },
      { href: "/tools/docverse/compress-image-100kb", label: "Compress to 100 KB" },
      { href: "/tools/docverse/passport-photo", label: "Passport size photo" },
      { href: "/tools/docverse/exam-documents", label: "Exam document desk" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "passport-photo": {
    intro:
      "This tool crops a portrait to the width and height you take from the application and can build a printable sheet. It is the page for “passport size photo maker” searches in India. It does not submit a passport application and it does not certify that the portrait meets the current Passport Seva rules.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Enter the size from the form. A common Indian passport print is 51 mm × 51 mm (2 × 2 inches) on a plain light background, but visa, OCI, and exam forms use other sizes. Place the face the way that instruction describes, then download a JPG or an A4 sheet.",
          "Print at 100% or Actual size. Measure one photo with a ruler. A “fit to page” print shrinks the millimetres even when the file was correct.",
        ],
      },
      {
        heading: "Rules that are revised",
        paragraphs: [
          "Background colour, how recent the photo must be, glasses, and the digital KB cap are set by the authority and change. This page will happily export a crop that a later rule rejects. Read the photo specification on the official PDF or website for your application year before you pay a fee or visit a PSK.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Use a sharp, front-facing colour photo. Heavy compression belongs on the KB tool after the crop, and only down to the maximum the form allows. A stamp-size crop is a different page. Do not upload a 2 × 2.5 cm stamp photo where a square passport photo is required.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The portrait is cropped in your browser. ContentVerse does not send it to a passport office. You upload the file yourself if the application is online.",
        ],
      },
    ],
    examples: [
      {
        title: "Square passport print",
        body: "Set 51 mm × 51 mm if that is what your current instruction says, export the sheet, and measure it. If the same sitting is also needed as a digital JPG under a KB cap, compress the single photo afterward to that cap.",
      },
      {
        title: "Exam form that says passport size but quotes pixels",
        body: "Enter the pixels or millimetres from the exam notice, not a generic 2 × 2 assumption. Then check the KB window. Exam desks and Passport Seva do not share one specification.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/stamp-size-photo", label: "Stamp size photo" },
      { href: "/tools/docverse/compress-image-50kb", label: "Compress to 50 KB" },
      { href: "/tools/docverse/compress-image-20kb", label: "Compress to 20 KB" },
      { href: "/tools/docverse/exam-documents", label: "Exam photo desk" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "stamp-size-photo": {
    intro:
      "This page starts from a 2.0 × 2.5 cm stamp size at 300 DPI, which is the usual Indian stamp photograph, and can add a name or date and an A4 or 4×6 sheet. Change the size when the form asks for something else, such as 2.5 × 3.5 cm. Stamp size is not the passport photograph.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Upload a portrait, confirm the centimetres, and crop so the head sits in the frame. Add a caption only if the form asks for a name or date on the print. Download the image or the sheet and print at Actual size.",
          "If the form also caps the file at 20 KB or 50 KB, compress after you are happy with the crop. Printing and uploading are separate checks.",
        ],
      },
      {
        heading: "Do not copy last year’s size",
        paragraphs: [
          "Schools, visa checklists, and recruitment forms reuse the words “stamp size” for different millimetres. The preset is a starting point, not a government standard that ContentVerse can guarantee. If the form prints a size, type that size even when it is not 2.0 × 2.5 cm.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "A caption inside a tiny photo can cover the chin. Skip the caption unless it is required. Use an even, light background if the form asks for one. The background remover is a separate tool and can leave a halo on hair.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Cropping and the print sheet are made locally. The file is not stored as an ID photo on a server.",
        ],
      },
    ],
    examples: [
      {
        title: "School form, 2 × 2.5 cm",
        body: "Leave the preset, print the 4×6 or A4 sheet at 100%, and cut after you measure one frame. If the school also wants a soft copy under 50 KB, compress that single JPG next.",
      },
      {
        title: "Form asks for 2.5 × 3.5 cm",
        body: "Change width and height before you export. A 2 × 2.5 cm file will not become the larger stamp because you rename it.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/passport-photo", label: "Passport size photo" },
      { href: "/tools/docverse/compress-image-50kb", label: "Compress to 50 KB" },
      { href: "/tools/docverse/id-card-print-layout", label: "ID card print layout" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "aadhaar-masking": {
    intro:
      "Mask an Aadhaar card photo by covering the first 8 digits, and the QR code when you do not need it, then download a flattened PNG. UIDAI has advised masking when Aadhaar is shared. This tool only redacts the image you open. It does not download a masked Aadhaar from uidai.gov.in and it does not prove identity.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Open a photo or scan of the card. Drag boxes over the first 8 digits so only the last 4 remain visible if that is what the recipient asked for. Cover the QR if the image will be posted or emailed. Export the PNG and look at it before you send it.",
          "The export is flattened, so the hidden pixels are not sitting under a removable box, and EXIF is stripped. Keep the unmasked original offline.",
        ],
      },
      {
        heading: "When a full number is still required",
        paragraphs: [
          "A bank, exam, or KYC desk can ask to see the full Aadhaar in person or on their own secure upload. A masked image will be rejected there. Masking rules and acceptable copies are set by UIDAI and by the organisation, and they can be updated. This page cannot tell you which copy a particular counter will take this year.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Use a straight, readable photo so the boxes sit on the digits and not on the name. If you also need a small JPG for a form, compress the masked PNG only after you have checked that the last 4 digits are the ones still visible. Do not crop the number away and call it masked if the form expects the last 4 to show.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The image never needs to leave this browser for the boxes to be drawn. Do not mask Aadhaar on a public PC. Do not send the unmasked original to chat apps once you have a masked copy for that purpose.",
        ],
      },
    ],
    examples: [
      {
        title: "Sharing Aadhaar in an email",
        body: "Cover the first 8 digits and the QR, download the PNG, and attach that file. If the office later demands the full number through its own portal, follow that portal. Do not post either version on social media.",
      },
      {
        title: "आधार मास्क before a scholarship form",
        body: "Read the form. If it wants a masked copy, use this tool. If it wants the e-Aadhaar PDF from UIDAI, download that from the official site instead of photographing the PVC card.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/redact-image", label: "Redact other ID details" },
      { href: "/tools/docverse/image-exif-metadata", label: "Strip photo EXIF" },
      { href: "/tools/docverse/compress-image", label: "Compress the masked image" },
      { href: "/cyberverse", label: "CyberVerse safety checks" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/yojanaverse", label: "YojanaVerse scheme finder" },
    ],
  },

  "resize-signature": {
    intro:
      "Fit a signature into the pixel width, height, and KB range printed in an SSC, IBPS, state, or other exam notice. The tool pads with white and reports whether the file sits in the range you type. It does not know this year’s circular until you enter those numbers.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Crop the ink tightly on the signature cropper, and clean grey paper first if the scan is muddy. Then enter the width, height, and minimum and maximum KB from the notice. Export the format the form names, usually JPG.",
          "If the status says the KB cap cannot be met at those pixels, do not invent a smaller dimension. Fixed pixels and a very small maximum can be impossible together. Check you transcribed the notice correctly, then use the clearest file that the form will still accept.",
        ],
      },
      {
        heading: "Sizes are per notification",
        paragraphs: [
          "A width that was common for one bank exam is not the SSC rule, and neither is guaranteed next year. Photo size and signature size are different lines in the same PDF. Type them separately. A corrigendum can change only one of them.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Black ink on white paper survives better than pencil. Thin strokes disappear when the file is forced under 10 KB. Preview at 100% and reject a result that breaks a character in your name.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Your signature is resized locally. It is not a digital signature certificate and it is not stored for reuse. Download it and upload it on the official form.",
        ],
      },
    ],
    examples: [
      {
        title: "Notice says 140 × 60 pixels and 10–20 KB",
        body: "Enter those pixels and that KB band after a tight crop. If the tool cannot land inside the band, the constraint may be physically tight. Re-read the notice before you change the pixels.",
      },
      {
        title: "Grey paper from a phone photo",
        body: "Run the background cleaner until the paper is white and the strokes remain, then resize. Resizing a grey page first wastes the KB budget on the background.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/signature-cropper", label: "Crop the signature first" },
      { href: "/tools/docverse/signature-background-cleaner", label: "Clean the paper background" },
      { href: "/tools/docverse/compress-image-10kb", label: "Compress to 10 KB" },
      { href: "/tools/docverse/exam-documents", label: "Exam document desk" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "exam-documents": {
    intro:
      "Prepare the photograph and signature for the exam cycle you are actually applying to. The desk stores the file type, pixel size, and KB window you take from that notification, then sends you to the crop and compress tools. It does not log you into SSC, UPSC, IBPS, NTA, or RRB.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Open the notification and every corrigendum. Write photo and signature on two lines: format, width, height, minimum KB, maximum KB, and background. Resize to the pixels first. Compress only if the file is still outside the KB window, and measure both again.",
          "Upload on the commission’s site yourself. Some OTRs also take a live photo in the portal. A file you made here cannot replace a live capture the form still requires.",
        ],
      },
      {
        heading: "Presets are not the circular",
        paragraphs: [
          "Any sample dimensions you see in a helper are examples from past notices. They go stale. NTA, SSC, UPSC, IBPS, and state boards do not share one photo rule, and the same board can change it between cycles. If a preset and your PDF disagree, follow the PDF.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Make the photo and the signature as separate files unless the notice explicitly wants one combined image. A white background and a recent face are common requests, not universal ones. Illegible handwriting on a declaration should be rewritten, not compressed harder.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Image edits run in the browser. A preset list may load published exam rules for the desk. Your photograph is not uploaded to ContentVerse for resizing. Do not type your registration password into this page.",
        ],
      },
    ],
    examples: [
      {
        title: "Photo 20–50 KB, signature under 20 KB",
        body: "Those are two jobs. Finish the portrait in its pixel box and only then use a compressor if it is over 50 KB. Crop and resize the signature on its own numbers. Do not send the portrait through the signature tool.",
      },
      {
        title: "Combined file requested in one line of the notice",
        body: "Only then use the photo-and-signature merge, after each part already meets its size. If the notice is silent, keep the files separate. Most Indian exam forms reject a collage.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/compress-image-20kb", label: "Compress photo to 20 KB" },
      { href: "/tools/docverse/passport-photo", label: "Passport size crop" },
      { href: "/tools/docverse/resize-signature", label: "Resize signature" },
      { href: "/tools/docverse/photo-signature-merge", label: "Merge photo and signature" },
      { href: "/tools/docverse/document-validator", label: "Check KB and pixels" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
      { href: "/jobs/tools/exam-age-eligibility", label: "Exam age eligibility" },
    ],
  },

  "organize-pdf": {
    intro:
      "Reorder, rotate, or drop pages in an unlocked PDF and download a new file. Use it when a portal wants marksheets in a set order, or when a scan came out backwards. The export keeps page content and drops interactive annotations, forms, and bookmarks.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Open a PDF that is not password locked. The list shows original page numbers. Move pages, rotate in 90-degree steps, or skip pages you do not want, then export.",
          "Keep the original. If you still need fillable fields or a signed form, do not replace that original with the export.",
        ],
      },
      {
        heading: "What portals ask for",
        paragraphs: [
          "Upload instructions change: some want one PDF under a size cap, some want separate files per certificate, some reject a PDF and want JPG. Organising pages does not compress the file to a KB limit. If the form caps megabytes, use the compress PDF tool after the order is right, and check the limit in this year’s notice.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Rotating a scan here fixes orientation. It does not OCR the page or sharpen a blurred photo. For a camera picture of a document, the scan-to-PDF tool is the better first step. For a single sideways page, rotate PDF is enough.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The PDF is rearranged in your browser. Do not organise Aadhaar, bank statements, or offer letters on a shared device.",
        ],
      },
    ],
    examples: [
      {
        title: "Class 10, then class 12, then degree",
        body: "Put the pages in the order the form lists, skip blank scanner pages, and download. If the portal wants three uploads instead of one, extract those page groups into separate PDFs.",
      },
      {
        title: "A form you still need to fill",
        body: "Finish the AcroForm on the form filler first. Organise only a copy you no longer need to type into, because the export is not a live form.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/rotate-pdf", label: "Rotate PDF pages" },
      { href: "/tools/docverse/extract-pdf-pages", label: "Extract PDF pages" },
      { href: "/tools/docverse/remove-pdf-pages", label: "Remove PDF pages" },
      { href: "/tools/compress-pdf", label: "Compress PDF" },
      { href: "/tools/merge-pdf", label: "Merge PDF" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "rotate-pdf": {
    intro:
      "Turn one page or every page of an unlocked PDF by 90, 180, or 270 degrees and download the corrected file. Use it when a phone scan or a marked sheet landed sideways. Rotation does not resize the PDF to an exam portal’s megabyte cap.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Open the PDF, rotate only the pages that are wrong, and download. Check the preview so a landscape drawing is not spun twice.",
          "If you also need to delete or reorder, switch to organise PDF. If you need a visible “draft” mark, use the watermark tool after the pages face the right way.",
        ],
      },
      {
        heading: "Portal files",
        paragraphs: [
          "Some uploaders reject a PDF that still contains a password, and some want JPG pages instead. This tool cannot open a password-protected file and it does not convert a PDF into a photograph. Limits on size and page count are in the current instructions and change by programme.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Rotation keeps the page as it was drawn. A blurry scan stays blurry. Re-scan dark pages rather than rotating them and hoping the portal’s preview will sharpen them.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The file stays on this device. Interactive fields and bookmarks may not survive the export, so keep the original if those matter.",
        ],
      },
    ],
    examples: [
      {
        title: "One sideways marksheet in a 12-page file",
        body: "Rotate that page only. Leave the rest. Download and open the new PDF once before you upload it.",
      },
      {
        title: "Every page is landscape",
        body: "Rotate all pages in one direction and read the first and last page. A second rotate in the same direction will leave them upside down.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/organize-pdf", label: "Organise PDF pages" },
      { href: "/tools/docverse/scan-to-pdf", label: "Scan photos to PDF" },
      { href: "/tools/compress-pdf", label: "Compress PDF" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "scan-to-pdf": {
    intro:
      "Turn photos of pages into a multi-page A4 PDF with an enhanced or black-and-white tone. It is a camera-to-PDF step for notes, receipts, and simple applications. It is not optical character recognition, and it does not guarantee a portal’s maximum upload size.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Photograph pages in order, on a flat surface, with the text upright. Upload them, pick Enhanced or Black & White, and download the A4 PDF. Open it and confirm every page is present and readable.",
          "Crop heavy borders in an image tool first if the photo is mostly table. For an existing PDF that only needs a quarter-turn, use rotate PDF instead of re-photographing.",
        ],
      },
      {
        heading: "Size limits move",
        paragraphs: [
          "A university or exam portal may cap the PDF at 1 MB or 2 MB or another figure that changes in the prospectus. This scanner does not target a KB value. If the download is too heavy, compress the PDF on the compress PDF page and read the result. If the portal wants JPG, do not upload this PDF.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Black & White helps faint pencil and hurts colour stamps or photographs on the page. Use Enhanced when colour matters. Glare and fingers in the frame are not removed. There is no text layer, so you cannot search the PDF or copy the words.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Pages are assembled in the browser. Receipts and IDs should not be scanned on a public computer. The PDF is not sent for OCR.",
        ],
      },
    ],
    examples: [
      {
        title: "A signed declaration photographed on a phone",
        body: "Shoot the page straight, build the PDF, and zoom the signature. If the form also wants a separate signature JPG in pixels, crop that signature in the signature tools. The PDF does not create that JPG.",
      },
      {
        title: "Three receipts for a reimbursement",
        body: "Order them the way the claim asks, download one PDF, and compress only if the mailbox or portal states a size cap. Keep the photos until the claim is accepted.",
      },
    ],
    relatedLinks: [
      { href: "/tools/images-to-pdf", label: "Images to PDF" },
      { href: "/tools/compress-pdf", label: "Compress PDF" },
      { href: "/tools/docverse/organize-pdf", label: "Organise PDF pages" },
      { href: "/tools/docverse/signature-cropper", label: "Crop a signature" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "signature-cropper": {
    intro:
      "Crop a signature out of a phone photo or a full-page scan so only the ink remains, before you resize it to an exam’s pixel box. Cropping does not set the SSC or bank KB limit. That is the next step, on the signature resizer, using the numbers in your notice.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Upload the page, drag the frame tight around the strokes, and leave a small margin of white. Export, then open the resizer if the form states width, height, and KB.",
          "If the paper is grey or lined, clean the background after the crop, or the lines will count as part of the signature.",
        ],
      },
      {
        heading: "Exam rules",
        paragraphs: [
          "Notices differ on whether the signature must touch the box, how much white is allowed, and the file type. A tight crop that looked right last year can be too tight for a form that wants padding. Read this cycle’s instruction. Do not crop a thumb impression in this tool and upload it as a signature.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Sign with a dark pen on blank white paper and photograph it in even light. A crop cannot invent strokes that the camera blurred. Include the full name you signed, not a cut-off last stroke.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The crop runs locally. A signature image can be misused, so download it to a private folder and do not post the uncropped page, which may contain other handwriting or an account number.",
        ],
      },
    ],
    examples: [
      {
        title: "Signature at the bottom of an application printout",
        body: "Crop only the ink. Do not include the printed declaration text. Then resize to the pixel size in the notice. The crop alone is usually too large in pixels and KB.",
      },
      {
        title: "Lined notebook paper",
        body: "Crop first so the cleaner has less page to process, then remove the lines. If lines remain, the portal’s preview often treats them as part of the signature.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/resize-signature", label: "Resize signature to the notice" },
      { href: "/tools/docverse/signature-background-cleaner", label: "Clean signature background" },
      { href: "/tools/docverse/exam-documents", label: "Exam document desk" },
      { href: "/tools/docverse/photo-signature-merge", label: "Combine photo and signature" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "photo-signature-merge": {
    intro:
      "Place a portrait and a signature in one JPG, with the signature under the photo, when a notice or upload box explicitly asks for a single combined file. If the form has two upload fields, do not merge. Most SSC, UPSC, and bank forms want the files separate.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Prepare the portrait at its required pixels and the signature at its required pixels first. Then merge. The tool does not stretch the signature to the width of the photo.",
          "Download the JPG and check that both parts are fully visible. A merge does not re-check each part’s original KB rule, and the combined file has its own size.",
        ],
      },
      {
        heading: "Only when the form says one file",
        paragraphs: [
          "Instructions change by exam and year. A combined specimen that a coaching site shows is not your notification. If the PDF says “upload photograph and signature separately”, skip this page. A live photo step on the portal is also separate and cannot be satisfied with a merged JPG.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Use a tight, clean signature so the lower band is ink, not a grey page. Leave the background of the portrait as the notice requires. If the combined JPG exceeds the single-file cap, compress that JPG to the cap the form states, then confirm both the face and the signature are still clear.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Both images are combined in the browser. You now have one file that contains a face and a signature. Store it as carefully as the originals.",
        ],
      },
    ],
    examples: [
      {
        title: "One upload box labelled photo with signature",
        body: "Merge only after each piece matches the sizes in that sentence. Preview the join. If the signature is sliced, go back and crop it with more margin before you merge again.",
      },
      {
        title: "Two upload boxes",
        body: "Do not use this tool. Upload the portrait and the signature as the two files you already resized. A merged image in the photo box is a common reason for a defective application.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/exam-documents", label: "Exam document desk" },
      { href: "/tools/docverse/passport-photo", label: "Passport size photo" },
      { href: "/tools/docverse/resize-signature", label: "Resize signature" },
      { href: "/tools/docverse/signature-cropper", label: "Crop signature" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "edit-pdf": {
    intro:
      "Add a text watermark, page numbers, or a handwritten signature image onto an unlocked PDF and download a copy. The signature you place is a picture on the page. It is not a digital signature, an Aadhaar eSign, or a DSC. Removing document properties does not black out text inside the pages.",
    sections: [
      {
        heading: "Steps",
        paragraphs: [
          "Open the PDF, add the watermark text or page numbers, or place the signature image where the page has space. Preview every page. Download the copy and keep the original if you still need a clean version.",
          "To redact an Aadhaar number that is part of the page image, use the image redaction tools on a screenshot or scan. A watermark does not hide the number.",
        ],
      },
      {
        heading: "What a portal will accept",
        paragraphs: [
          "Some offices want a DSC from a licensed token, which this browser tool cannot create. Some want initials on each page and will accept a drawn image. The rule is in that office’s current checklist and changes. Page numbers you add can collide with numbers already printed on the scan.",
        ],
      },
      {
        heading: "Quality",
        paragraphs: [
          "Place the signature image so it does not cover a clause you need to read. A huge opaque watermark can make a form fail visual checks. The export omits live form fields and bookmarks, so fill a form before you stamp a copy you no longer need to edit.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Edits run locally. A signature image placed on a contract is sensitive. Do not edit PDFs that contain account numbers on a shared computer, and do not treat “remove properties” as redaction.",
        ],
      },
    ],
    examples: [
      {
        title: "DRAFT across a proposal",
        body: "Add the word DRAFT, preview that it does not hide the price table, and send the copy. Keep the unwatermarked file for the version you will sign.",
      },
      {
        title: "Initials on a scanned agreement",
        body: "Place a small signature image on the margin of each page you need. This does not replace a notary or a DSC if the other party asked for one. Check that the image is opaque enough to see and not so large that it covers a clause.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/pdf-watermark", label: "PDF watermark only" },
      { href: "/tools/docverse/pdf-page-numbers", label: "Page numbers only" },
      { href: "/tools/docverse/pdf-form-filler", label: "Fill a PDF form" },
      { href: "/tools/docverse/signature-cropper", label: "Crop a signature image" },
      { href: "/tools/docverse/redact-image", label: "Redact an image" },
      { href: "/documentverse", label: "DocumentVerse hub" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },
};
