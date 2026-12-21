export type DocverseSeoBoost = {
  keywords: string[];
  faqs: Array<{ q: string; a: string }>;
  titleHi?: string;
  descriptionHi?: string;
  titleEnBoost?: string;
  descriptionEnBoost?: string;
};

function onDevice(limit: string) {
  return `The file stays on this device. Nothing is uploaded. Export ${limit} and check the preview, pixel size, and file type against your current notification before you submit.`;
}

export const DOCVERSE_SEO: Partial<Record<string, DocverseSeoBoost>> = {
  "remove-background": {
    titleEnBoost: "Remove Image Background Online — Transparent PNG & Color Changer",
    descriptionEnBoost: "Remove backgrounds from portraits or product photos in your browser. Compare the original and cutout, then download a transparent PNG or a JPG with a solid background.",
    titleHi: "फ़ोटो का बैकग्राउंड हटाएँ — ऑनलाइन PNG और रंग बदलें",
    descriptionHi: "पोर्ट्रेट या प्रोडक्ट फ़ोटो का बैकग्राउंड हटाएँ। पहले और बाद की तुलना करें और पारदर्शी PNG या नए रंग के साथ JPG डाउनलोड करें।",
    keywords: ["remove image background online", "transparent PNG background remover", "product photo background remover", "फोटो का बैकग्राउंड हटाएं"],
    faqs: [
      { q: "Which mode should I use for a portrait in a room?", a: "Choose Detect subject. It estimates the main subject even when the background has furniture, patterns or several colors. Compare the result around hair and edges before exporting." },
      { q: "How do I download a transparent background?", a: "Choose Transparent (PNG), process the image, then select Download image. Choose a color if you want a JPG with a filled background." },
    ],
  },
  "pdf-preview": {
    titleEnBoost: "PDF Viewer Online — Preview Pages and Check Page Size",
    descriptionEnBoost: "Open a PDF in your browser, preview each page, and check the page count and first-page dimensions in millimetres. Files stay on your device.",
    titleHi: "PDF व्यूअर — पेज देखें और पेज का आकार जाँचें",
    descriptionHi: "PDF ब्राउज़र में खोलें, हर पेज का प्रीव्यू देखें और पहले पेज का आकार मिलीमीटर में जाँचें। फ़ाइल आपके डिवाइस पर रहती है।",
    keywords: ["PDF viewer online", "PDF page preview", "check PDF page size", "PDF पेज का आकार"],
    faqs: [],
  },
  "compress-image-10kb": {
    titleEnBoost: "Compress Photo to 10 KB Free — Signature & Small Form Upload India",
    descriptionEnBoost:
      "Shrink a signature or small portal photo to 10 KB or under in your browser. JPG, PNG, and WebP stay on your device for SSC, state, and bank uploads.",
    titleHi: "फोटो 10 केबी करें — सिग्नेचर और छोटे फॉर्म अपलोड के लिए मुफ़्त",
    descriptionHi:
      "सिग्नेचर या छोटी फोटो को ब्राउज़र में 10 KB या उससे कम करें। फ़ाइल डिवाइस पर ही रहती है। SSC और बैंक फॉर्म से पहले साइज जांच लें।",
    keywords: [
      "compress photo to 10kb",
      "फोटो 10 केबी",
      "फोटो छोटा करना",
      "signature 10kb",
      "SSC signature size",
      "image compressor India",
    ],
    faqs: [
      {
        q: "How do I compress a signature to 10 KB?",
        a: "Upload a JPG, PNG, or WebP. The target is preset to 10 KB and the tool scales quality, then dimensions only if needed. " + onDevice("a JPG"),
      },
      {
        q: "फोटो 10 केबी कैसे करें?",
        a: "फोटो या सिग्नेचर चुनें। टूल इसी डिवाइस पर फाइल को लगभग 10 KB तक छोटा करता है। आधिकारिक नोटिस में KB और पिक्सेल की सीमा अलग हो सकती है, अपलोड से पहले मिला लें।",
      },
      {
        q: "Which format should a 10 KB signature be?",
        a: "Most Indian exam and bank portals ask for JPG. This page outputs an image you can download after you confirm the notice allows JPG and a 10 KB ceiling.",
      },
      {
        q: "Does the photo leave my phone?",
        a: "No. Compression runs in the browser on this device. Keep the original scan in case the portal rejects the compressed file.",
      },
    ],
  },
  "compress-image-20kb": {
    titleEnBoost: "Compress Photo to 20 KB Online — JPG, PNG & WebP",
    descriptionEnBoost:
      "Reduce a photo or signature to a 20,000-byte target in your browser. Preview the result and check its exact size, format and dimensions before downloading.",
    titleHi: "फोटो 20 KB तक छोटा करें — JPG, PNG और WebP",
    descriptionHi:
      "फोटो या हस्ताक्षर का आकार 20,000 बाइट तक घटाएँ। डाउनलोड से पहले फ़ाइल का सही आकार, फ़ॉर्मैट और पिक्सेल देखें।",
    keywords: [
      "compress photo to 20kb",
      "फोटो 20 केबी",
      "फोटो छोटा करना",
      "SSC photo 20kb",
      "UPSC photo compress",
      "bank form photo size",
      "20kb image compressor India",
    ],
    faqs: [
      {
        q: "How can I compress a photo to 20 KB for SSC or a bank form?",
        a: "Choose a JPG, PNG, or WebP. The 20 KB target is already set. Quality drops first; dimensions change only if the file is still over the limit. " + onDevice("the result"),
      },
      {
        q: "फोटो 20 केबी कैसे करें?",
        a: "फोटो अपलोड करें। टूल फाइल को आपके फोन या कंप्यूटर पर ही लगभग 20 KB करता है। SSC, UPSC और बैंक नोटिस में पिक्सेल और JPG नियम अलग होते हैं — अपलोड से पहले नोटिस देखें।",
      },
      {
        q: "Is 20 KB the SSC photo limit?",
        a: "Many SSC and state portals have used a 20 KB photo or signature cap, but the limit changes by exam and year. Use the size printed in your current notification, not a general rule.",
      },
      {
        q: "Will compressing to 20 KB blur the face?",
        a: "Tight limits can soften detail. Check the preview at full size. If the notice also fixes width and height, resize to those pixels before you chase the KB cap.",
      },
    ],
  },
  "compress-image-30kb": {
    titleEnBoost: "Compress Photo to 30 KB Free — Certificate & Form Upload India",
    descriptionEnBoost:
      "Compress a photograph or scanned certificate to 30 KB or under locally. See the exact KB saved before you download.",
    titleHi: "फोटो 30 केबी करें — सर्टिफिकेट और फॉर्म अपलोड मुफ़्त",
    descriptionHi:
      "फोटो या स्कैन किए सर्टिफिकेट को 30 KB या कम करें। फाइल डिवाइस पर रहती है और डाउनलोड से पहले असली KB दिखता है।",
    keywords: [
      "compress photo to 30kb",
      "फोटो 30 केबी",
      "फोटो छोटा करना",
      "certificate compress 30kb",
      "form photo upload India",
    ],
    faqs: [
      {
        q: "How do I make a photo 30 KB?",
        a: "Upload up to 15 images. The tool aims for 30 KB or under and shows the achieved size. " + onDevice("JPG, PNG, or WebP"),
      },
      {
        q: "फोटो 30 केबी कैसे घटाएं?",
        a: "इमेज चुनें। कंप्रेशन इसी ब्राउज़र में होता है। पोर्टल JPG मांगता है तो आउटपुट फॉर्मेट और KB दोनों नोटिस से मिला लें।",
      },
      {
        q: "Can I compress a scanned certificate to 30 KB?",
        a: "Yes for a photo or scan saved as JPG, PNG, or WebP. Text on a tight 30 KB file can become hard to read, so zoom the preview before you upload it as a document.",
      },
      {
        q: "Is the file uploaded to a server?",
        a: "No. The image is processed on this device and you download the smaller copy yourself.",
      },
    ],
  },
  "compress-image-50kb": {
    titleEnBoost: "Compress Photo to 50 KB Free — Passport, SSC & Govt Upload India",
    descriptionEnBoost:
      "Compress passport-style photos and documents to 50 KB or under in your browser, with a size check before download.",
    titleHi: "फोटो 50 केबी करें — पासपोर्ट, SSC और सरकारी अपलोड मुफ़्त",
    descriptionHi:
      "पासपोर्ट फोटो और दस्तावेज़ को 50 KB या कम करें। फोटो छोटा करना ब्राउज़र में होता है और डाउनलोड से पहले साइज जांचा जाता है।",
    keywords: [
      "compress photo to 50kb",
      "फोटो 50 केबी",
      "फोटो छोटा करना",
      "पासपोर्ट फोटो",
      "SSC photo 50kb",
      "passport photo compressor India",
    ],
    faqs: [
      {
        q: "How do I compress a photo to 50 KB?",
        a: "Upload a JPG, PNG, or WebP. The tool keeps reducing quality until the file is at or under 50 KB, then you can preview and download. " + onDevice("the compressed photo"),
      },
      {
        q: "फोटो 50 केबी कैसे करें?",
        a: "फोटो चुनें। टूल उसे इसी डिवाइस पर 50 KB या उससे कम करने की कोशिश करता है। पासपोर्ट या परीक्षा पोर्टल का पिक्सेल नियम अलग हो तो पहले रिसाइज करें।",
      },
      {
        q: "Is 50 KB enough for a passport or SSC photo?",
        a: "Some application portals accept photos up to 50 KB, and some want a range such as 20–50 KB. Match both the minimum and maximum in your notice. A file that is too small can also be rejected.",
      },
      {
        q: "Which image format should I download?",
        a: "Govt and bank forms in India usually want JPG. Confirm JPG versus PNG in the instructions, then download only after the preview shows a clear face and the right background.",
      },
    ],
  },
  "compress-image-100kb": {
    titleEnBoost: "Compress Photo to 100 KB Free — PAN, ID & Application Scan India",
    descriptionEnBoost:
      "Compress photos, PAN or ID scans, and application documents to 100 KB or under. Batch download stays on your device.",
    titleHi: "फोटो 100 केबी करें — पैन, आईडी और आवेदन स्कैन मुफ़्त",
    descriptionHi:
      "फोटो, पैन या आईडी स्कैन और आवेदन दस्तावेज़ को 100 KB या कम करें। फाइलें डिवाइस पर ही प्रोसेस होती हैं।",
    keywords: [
      "compress image to 100kb",
      "फोटो 100 केबी",
      "फोटो छोटा करना",
      "PAN card scan compress",
      "ID photo 100kb",
      "document compressor India",
    ],
    faqs: [
      {
        q: "How do I compress an image to 100 KB?",
        a: "Add up to 15 JPG, PNG, or WebP files. Each is compressed toward 100 KB on this device. Download one file or a ZIP.",
      },
      {
        q: "फोटो 100 केबी कैसे करें?",
        a: "इमेज अपलोड करें। टूल सर्वर पर फाइल नहीं भेजता। 100 KB से कम होने के बाद प्रीव्यू में नाम और नंबर पढ़कर ही अपलोड करें।",
      },
      {
        q: "Can I compress a PAN or Aadhaar scan to 100 KB?",
        a: "Yes if you already have a photo of the card. Mask the first 8 Aadhaar digits before you share a scan. This compressor does not verify that the scan meets a portal’s pixel rules.",
      },
      {
        q: "Does compression remove the original?",
        a: "No. Your original file stays where you picked it. Only the downloaded copy is the smaller image.",
      },
    ],
  },
  "compress-image-200kb": {
    titleEnBoost: "Compress Photo to 200 KB Free — UPSC & University Upload India",
    descriptionEnBoost:
      "Compress a clear exam or university photo under 200 KB in your browser. Check sharpness before you upload.",
    titleHi: "फोटो 200 केबी करें — UPSC और यूनिवर्सिटी अपलोड मुफ़्त",
    descriptionHi:
      "साफ परीक्षा या यूनिवर्सिटी फोटो को 200 KB से कम करें। फोटो छोटा करना डिवाइस पर होता है। अपलोड से पहले शार्पनेस देख लें।",
    keywords: [
      "compress photo to 200kb",
      "फोटो 200 केबी",
      "फोटो छोटा करना",
      "UPSC photo size",
      "university photo upload",
      "200kb image compressor",
    ],
    faqs: [
      {
        q: "How do I compress a photo under 200 KB for UPSC or a university form?",
        a: "The target is preset to 200 KB. Upload the photo, preview the face, and download when the reported size is under the cap in your notice. " + onDevice("the file"),
      },
      {
        q: "फोटो 200 केबी कैसे करें?",
        a: "फोटो चुनें। टूल उसे ब्राउज़र में 200 KB से कम करने की कोशिश करता है। UPSC और यूनिवर्सिटी की KB और पिक्सेल सीमा नोटिस के हिसाब से बदलती है।",
      },
      {
        q: "Is 200 KB the UPSC photo limit?",
        a: "UPSC and university portals publish their own minimum and maximum. 200 KB is a common ceiling, not a guarantee for every form. Follow the PDF notification for your cycle.",
      },
      {
        q: "Will a 200 KB photo stay clear?",
        a: "Usually clearer than a 20 KB file. Still zoom the eyes and text in the preview. If the notice fixes dimensions, set those pixels before compressing.",
      },
    ],
  },
  "compress-image-500kb": {
    titleEnBoost: "Compress Photo to 500 KB Free — Marksheet & Portal Upload India",
    descriptionEnBoost:
      "Compress a large camera photo or scanned marksheet under 500 KB on your device for scholarship, passport, and university portals.",
    titleHi: "फोटो 500 केबी करें — मार्कशीट और पोर्टल अपलोड मुफ़्त",
    descriptionHi:
      "बड़ी कैमरा फोटो या मार्कशीट स्कैन को 500 KB से कम करें। स्कॉलरशिप, पासपोर्ट और यूनिवर्सिटी पोर्टल से पहले साइज यहीं जांचें।",
    keywords: [
      "compress photo to 500kb",
      "फोटो 500 केबी",
      "फोटो छोटा करना",
      "marksheet compress",
      "scholarship document upload",
      "500kb image reducer India",
    ],
    faqs: [
      {
        q: "How do I reduce a photo under 500 KB?",
        a: "Upload the camera photo or scan. The tool compresses it on this device toward 500 KB and shows the new size before download.",
      },
      {
        q: "फोटो 500 केबी कैसे करें?",
        a: "बड़ी फोटो चुनें। कंप्रेशन फोन या कंप्यूटर पर ही होता है। पोर्टल 500 KB से कम JPG मांगता है तो प्रीव्यू में लिखावट पढ़कर डाउनलोड करें।",
      },
      {
        q: "Can I compress a marksheet photo to 500 KB?",
        a: "Yes for an image file. If the portal wants a PDF, compress the scan here only when an image upload is allowed. Illegible text means you should use a higher KB limit.",
      },
      {
        q: "Is 500 KB small enough for passport upload?",
        a: "Some passport and university steps cap images around 500 KB, and some want a smaller range. Use the size written on the official page for your application.",
      },
    ],
  },
  "passport-photo": {
    titleEnBoost: "Passport Size Photo Maker India — Crop, JPG & Print Sheet Free",
    descriptionEnBoost:
      "Crop a portrait to the passport or application size in your notice and download a JPG or a printable A4 sheet. The photo stays on your device.",
    titleHi: "पासपोर्ट फोटो मेकर — क्रॉप, JPG और प्रिंट शीट मुफ़्त",
    descriptionHi:
      "नोटिस के अनुसार पासपोर्ट फोटो क्रॉप करें और JPG या A4 शीट डाउनलोड करें। फोटो इसी डिवाइस पर रहती है।",
    keywords: [
      "passport size photo maker",
      "पासपोर्ट फोटो",
      "passport photo India",
      "passport size photo JPG",
      "2x2 photo India",
      "visa photo maker",
    ],
    faqs: [
      {
        q: "How do I make a passport size photo online?",
        a: "Enter the width and height from your application, adjust the crop so the face sits as the notice describes, and download a JPG or an A4 sheet. Printing must be at 100% or Actual size, then measure one photo.",
      },
      {
        q: "पासपोर्ट फोटो साइज क्या है?",
        a: "भारतीय पासपोर्ट के लिए अक्सर 51 मिमी × 51 मिमी (2×2 इंच) सफेद बैकग्राउंड मांगा जाता है, लेकिन वीजा और परीक्षा फॉर्म अलग साइज मांगते हैं। हमेशा अपने आधिकारिक निर्देश का माप डालें।",
      },
      {
        q: "Which background and format should I use?",
        a: "Indian passport photos are commonly a recent colour portrait on a plain light background, saved as JPG. Exam forms may want a different background or KB range. This tool crops and exports; it does not certify the photo.",
      },
      {
        q: "Does my photo get uploaded?",
        a: "No. Cropping and the printable sheet are made in your browser. Do not submit the file until the face, background, and file size match the instructions.",
      },
    ],
  },
  "stamp-size-photo": {
    titleEnBoost: "Stamp Size Photo Maker India — 2×2.5 cm & Print Sheet Free",
    descriptionEnBoost:
      "Create a 2.0 × 2.5 cm Indian stamp size photo with an optional name and date, plus an A4 or 4×6 print sheet, on your device.",
    titleHi: "स्टाम्प साइज फोटो बनाएं — 2×2.5 सेमी और प्रिंट शीट मुफ़्त",
    descriptionHi:
      "2.0 × 2.5 सेमी स्टाम्प साइज फोटो बनाएं, नाम या तारीख जोड़ें, और A4 या 4×6 शीट प्रिंट करें। फोटो डिवाइस पर रहती है।",
    keywords: [
      "stamp size photo",
      "स्टाम्प साइज फोटो",
      "2x2.5 cm photo",
      "stamp size photo maker India",
      "passport and stamp photo",
      "फोटो छोटा करना",
    ],
    faqs: [
      {
        q: "What is stamp size photo in India?",
        a: "A common stamp size is 2.0 × 2.5 cm. Some forms ask for 2.5 × 3.5 cm or another pair. This page starts at 2.0 × 2.5 cm at 300 DPI. Change the size if your form says otherwise.",
      },
      {
        q: "स्टाम्प साइज फोटो कैसे बनाएं?",
        a: "पोर्ट्रेट अपलोड करें, क्रॉप ठीक करें, और जरूरत हो तो नाम या तारीख जोड़ें। A4 या 4×6 शीट को 100% साइज पर प्रिंट करके एक फोटो नाप लें।",
      },
      {
        q: "Can I use a stamp photo for a passport form?",
        a: "Only if that form asks for stamp size. Indian passport photographs are usually square and larger than stamp size. Read the photo box on your form.",
      },
      {
        q: "Which file stays on my device?",
        a: "The original and the export are handled locally. Download the JPG or print sheet from this browser; it is not stored on a ContentVerse server.",
      },
    ],
  },
  "aadhaar-masking": {
    titleEnBoost: "Aadhaar Masking Tool — Hide First 8 Digits Free, On Your Device",
    descriptionEnBoost:
      "Mask the first 8 digits of an Aadhaar image and black out the QR or other ID details. Export a flattened PNG with EXIF removed. The file never leaves your device.",
    titleHi: "आधार मास्क टूल — पहले 8 अंक छुपाएं, फाइल डिवाइस पर",
    descriptionHi:
      "आधार के पहले 8 अंक और जरूरत हो तो QR को काले बॉक्स से ढकें। EXIF हटाकर PNG डाउनलोड करें। स्कैन सर्वर पर नहीं जाता।",
    keywords: [
      "aadhaar masking",
      "आधार मास्क",
      "aadhaar card mask first 8 digits",
      "mask aadhaar online",
      "आधार कार्ड मास्क",
      "UIDAI masked aadhaar",
    ],
    faqs: [
      {
        q: "How do I mask Aadhaar first 8 digits?",
        a: "Open a photo of the card, drag black boxes over the first 8 digits, and cover the QR code if you are sharing the image. Download the flattened PNG. Only the last 4 digits should remain visible when a masked copy is required.",
      },
      {
        q: "आधार मास्क कैसे करें?",
        a: "आधार की फोटो पर पहले 8 अंक और QR के ऊपर काला बॉक्स खींचें। फाइल इसी डिवाइस पर रहती है। शेयर करने से पहले बाकी नंबर या पता भी ढक दें अगर फॉर्म मांगे।",
      },
      {
        q: "Is masked Aadhaar accepted everywhere?",
        a: "UIDAI advises masking when Aadhaar is shared, but a bank, exam, or KYC desk can still ask to see the full number in person. This tool only redacts the image you export.",
      },
      {
        q: "Does the Aadhaar photo get uploaded?",
        a: "No. Boxes are drawn in your browser and the PNG is re-encoded so the covered pixels and EXIF are not in the download. Keep the unmasked original private.",
      },
    ],
  },
  "resize-signature": {
    titleEnBoost: "Resize Signature Online — SSC, Bank & Govt Exam Pixels India",
    descriptionEnBoost:
      "Fit a signature into the pixel size and KB range from your SSC, IBPS, or other exam notice, with white padding, on this device.",
    titleHi: "सिग्नेचर रिसाइज — SSC, बैंक और सरकारी परीक्षा पिक्सेल",
    descriptionHi:
      "हस्ताक्षर को नोटिस वाले पिक्सेल और KB रेंज में फिट करें। सफेद पैडिंग के साथ फाइल डिवाइस पर ही बनती है।",
    keywords: [
      "resize signature online",
      "SSC signature size",
      "signature resize pixels",
      "हस्ताक्षर छोटा करना",
      "bank exam signature KB",
      "फोटो छोटा करना",
    ],
    faqs: [
      {
        q: "How do I resize a signature for SSC or a bank exam?",
        a: "Crop the ink tightly, enter the width and height from the notice, and set the minimum and maximum KB. Very small KB caps can be impossible at a fixed pixel size. " + onDevice("a JPG or PNG as required"),
      },
      {
        q: "सिग्नेचर का साइज कितना रखना चाहिए?",
        a: "SSC, IBPS और राज्य परीक्षाओं में चौड़ाई, ऊंचाई और KB अलग होते हैं। इस पेज पर नोटिस के पिक्सेल भरें। अनुमानित साइज अपलोड न करें।",
      },
      {
        q: "Which background should a signature have?",
        a: "Most notices want black ink on a plain white background. Use the signature background cleaner first if the paper looks grey, then resize.",
      },
      {
        q: "Will you store my signature?",
        a: "No. The image is resized in the browser. Download it and upload only on the official application site.",
      },
    ],
  },
  "signature-background-cleaner": {
    titleEnBoost: "Signature Background Remover — White or Transparent PNG India",
    descriptionEnBoost:
      "Remove paper grey from a pen signature, boost ink contrast, and export a white or transparent PNG or JPG on your device.",
    titleHi: "सिग्नेचर बैकग्राउंड हटाएं — सफेद या ट्रांसपेरेंट PNG",
    descriptionHi:
      "पेन सिग्नेचर से कागज की छाया हटाएं, स्याही साफ करें, और सफेद या ट्रांसपेरेंट PNG/JPG डाउनलोड करें।",
    keywords: [
      "signature background remover",
      "signature white background",
      "हस्ताक्षर बैकग्राउंड हटाना",
      "transparent signature PNG",
      "SSC signature cleaner",
    ],
    faqs: [
      {
        q: "How do I remove the background from a signature?",
        a: "Upload a scan on plain paper. Raise the paper-whiten control until grey disappears, then increase ink contrast only until strokes stay solid. Export white JPG for most exam portals or transparent PNG for documents.",
      },
      {
        q: "क्या सिग्नेचर की सफेदी यहीं होती है?",
        a: "हाँ। फोटो ब्राउज़र में ही साफ होती है। सर्वर पर अपलोड नहीं होती। परीक्षा फॉर्म अक्सर सफेद बैकग्राउंड JPG मांगता है।",
      },
      {
        q: "Why do parts of my signature disappear?",
        a: "Light pencil or faint ink can be treated as paper. Lower the whiten threshold and check every stroke in the preview before you download.",
      },
      {
        q: "Can I use the cleaned file on an SSC form?",
        a: "Yes after you resize it to the notice’s pixels and KB. Cleaning does not set the exam dimensions for you.",
      },
    ],
  },
  "exam-documents": {
    titleHi: "परीक्षा फोटो, सिग्नेचर व दस्तावेज़ तैयारी — UPSC, SSC, IBPS",
    descriptionHi:
      "आधिकारिक परीक्षा नोटिस के अनुसार फोटो, हस्ताक्षर, पात्रता आयु, दस्तावेज़ चेकलिस्ट और आवेदन रिमाइंडर तैयार करें — UPSC, CDS, NDA, SSC और बैंक परीक्षाएँ।",
    keywords: [
      "exam photo resizer",
      "UPSC SSC photo resizer",
      "CDS NDA photo signature size",
      "परीक्षा फोटो",
      "सिग्नेचर साइज",
      "SSC photo signature",
      "IBPS document checklist",
    ],
    faqs: [
      {
        q: "How should I prepare an SSC, UPSC, or IBPS photo and signature?",
        a: "Open the notification for your exam cycle and note photo and signature separately: file type, pixels, and minimum and maximum KB. Resize to the pixels first, then compress only if the file is still too large, and measure both again.",
      },
      {
        q: "क्या परीक्षा फोटो और सिग्नेचर एक साथ अपलोड होते हैं?",
        a: "ज्यादातर SSC, UPSC और बैंक फॉर्म फोटो और हस्ताक्षर अलग मांगते हैं। संयुक्त फाइल तभी बनाएं जब नोटिस साफ-साफ एक फाइल मांगे।",
      },
      {
        q: "Which photo format do Indian exam forms accept?",
        a: "JPG is the usual format. PNG is rejected on many portals. Dimensions and the KB window are in the notice and can change in a corrigendum.",
      },
      {
        q: "Do my exam documents stay on this device?",
        a: "Photo and signature tools run in the browser. Preset lists may load exam rules for the desk, but your image file is not uploaded for resizing.",
      },
    ],
  },
  "heic-to-jpg": {
    titleEnBoost: "HEIC to JPG Converter Free — iPhone Photo for Indian Forms",
    descriptionEnBoost:
      "Convert an iPhone HEIC photo to JPG in a browser that can decode HEIC, so SSC, bank, and university forms accept the file. Conversion stays on your device.",
    titleHi: "HEIC से JPG — iPhone फोटो को फॉर्म अपलोड के लिए बदलें",
    descriptionHi:
      "iPhone की HEIC फोटो को JPG में बदलें ताकि SSC, बैंक और यूनिवर्सिटी फॉर्म फाइल लें। कन्वर्जन डिवाइस पर होता है।",
    keywords: [
      "HEIC to JPG",
      "iPhone photo to JPG",
      "HEIC converter India",
      "फोटो JPG बनाएं",
      "HEIC to JPEG free",
      "form upload JPG",
    ],
    faqs: [
      {
        q: "How do I convert an iPhone HEIC photo to JPG?",
        a: "Choose the HEIC file in Safari or another browser that can decode HEIC. The page exports a JPG locally. If the browser cannot read HEIC, export JPG from the Photos app and upload that instead.",
      },
      {
        q: "HEIC फोटो फॉर्म पर क्यों नहीं चलती?",
        a: "ज्यादातर भारतीय परीक्षा और बैंक पोर्टल JPG या JPEG मांगते हैं, HEIC नहीं। पहले JPG बनाएं, फिर नोटिस वाला KB और पिक्सेल सेट करें।",
      },
      {
        q: "Does converting HEIC upload my camera roll?",
        a: "No. Only the file you pick is decoded in this browser, and you download the JPG yourself.",
      },
      {
        q: "Will the JPG be small enough for SSC?",
        a: "Conversion changes the format. It does not guarantee a 20 KB or 50 KB cap. Compress the JPG afterward to the limit in your notice.",
      },
    ],
  },
  "rotate-pdf": {
    titleEnBoost: "Rotate PDF Pages Free — 90°, 180°, 270° on Your Device India",
    descriptionEnBoost:
      "Rotate one page or every page of an unlocked PDF by 90, 180, or 270 degrees in your browser. The PDF is not uploaded.",
    titleHi: "PDF पेज घुमाएं — 90°, 180°, 270° मुफ़्त, डिवाइस पर",
    descriptionHi:
      "अनलॉक PDF के एक या सभी पेज 90, 180 या 270 डिग्री घुमाएं। फाइल ब्राउज़र में रहती है।",
    keywords: [
      "rotate PDF",
      "rotate PDF pages online",
      "PDF घुमाएं",
      "PDF 90 degree rotate",
      "turn PDF sideways India",
    ],
    faqs: [
      {
        q: "How do I rotate a PDF page?",
        a: "Upload an unlocked PDF, rotate the page that is sideways, and download the new file. Rotation is saved in the exported PDF.",
      },
      {
        q: "क्या PDF सर्वर पर जाती है?",
        a: "नहीं। पेज घुमाना इसी डिवाइस पर होता है। पासवर्ड वाली PDF पहले खोलें।",
      },
      {
        q: "Can I rotate only one page?",
        a: "Yes. Rotate the pages that need it and leave the others as they are, then download.",
      },
      {
        q: "Will forms and signatures inside the PDF survive?",
        a: "Page content is rewritten into the export. Interactive fields, comments, and bookmarks may not carry over. Keep the original if you still need those.",
      },
    ],
  },
  "remove-pdf-pages": {
    titleEnBoost: "Remove PDF Pages Free — Delete Pages Locally India",
    descriptionEnBoost:
      "Delete unwanted pages from an unlocked PDF in your browser and download the remaining pages. The file stays on your device.",
    titleHi: "PDF पेज हटाएं — बिना अपलोड, मुफ़्त",
    descriptionHi:
      "अनलॉक PDF से फालतू पेज हटाएं और बाकी पेज डाउनलोड करें। दस्तावेज़ डिवाइस पर ही रहता है।",
    keywords: [
      "remove PDF pages",
      "delete PDF page online",
      "PDF पेज हटाना",
      "PDF page remover India",
      "remove page from PDF free",
    ],
    faqs: [
      {
        q: "How do I delete pages from a PDF?",
        a: "Open an unlocked PDF, untick the pages you want to drop, and export a PDF of the pages you kept.",
      },
      {
        q: "क्या हटाए पेज वापस आ सकते हैं?",
        a: "डाउनलोड की गई फाइल में हटाए पेज नहीं होते। असली PDF आपके डिवाइस पर जस की तस रहती है जब तक आप उसे खुद न मिटाएं।",
      },
      {
        q: "Can I remove a page from a scanned PDF?",
        a: "Yes. Page removal does not need selectable text. It cannot open a password-protected file.",
      },
      {
        q: "Is the PDF uploaded?",
        a: "No. Pages are rearranged in your browser and you download the shorter copy.",
      },
    ],
  },
  "extract-pdf-pages": {
    titleEnBoost: "Extract PDF Pages Free — Save Selected Pages India",
    descriptionEnBoost:
      "Pick pages from a multi-page PDF and save them as a separate PDF on your device. Useful for marksheets, hall tickets, and form annexures.",
    titleHi: "PDF से पेज निकालें — चुने हुए पेज अलग सेव करें",
    descriptionHi:
      "मल्टी-पेज PDF से मार्कशीट, हॉल टिकट या फॉर्म के पेज चुनकर अलग PDF बनाएं। फाइल डिवाइस पर रहती है।",
    keywords: [
      "extract PDF pages",
      "split PDF pages",
      "PDF पेज निकालना",
      "save selected PDF pages",
      "marksheet PDF extract",
    ],
    faqs: [
      {
        q: "How do I extract specific pages from a PDF?",
        a: "Open the PDF, keep only the pages you want, reorder them if needed, and download a new PDF. The original file is unchanged.",
      },
      {
        q: "PDF से एक पेज कैसे निकालें?",
        a: "जिस पेज की जरूरत है उसे रखें और बाकी हटाकर नई PDF डाउनलोड करें। काम ब्राउज़र में होता है।",
      },
      {
        q: "Can I pull a marksheet page out of a combined PDF?",
        a: "Yes when the file is unlocked. You get a new PDF with the pages you selected, not a JPG. Photograph tools are separate if a portal wants an image.",
      },
      {
        q: "Are extracted pages uploaded?",
        a: "No. Extraction runs locally. Download the new PDF and upload it only on the official portal.",
      },
    ],
  },
  "pdf-watermark": {
    titleEnBoost: "Add Watermark to PDF Free — Draft or Confidential, On Device",
    descriptionEnBoost:
      "Stamp custom text such as DRAFT or CONFIDENTIAL across an unlocked PDF in your browser and download the copy.",
    titleHi: "PDF पर वॉटरमार्क लगाएं — DRAFT या गोपनीय, डिवाइस पर",
    descriptionHi:
      "अनलॉक PDF पर DRAFT, CONFIDENTIAL या अपना टेक्स्ट वॉटरमार्क लगाएं और कॉपी डाउनलोड करें।",
    keywords: [
      "PDF watermark",
      "add watermark to PDF",
      "PDF वॉटरमार्क",
      "confidential PDF stamp",
      "draft watermark PDF India",
    ],
    faqs: [
      {
        q: "How do I add a watermark to a PDF?",
        a: "Upload an unlocked PDF, type the watermark text, preview the pages, and download. The mark is drawn on the page; it is not a digital signature.",
      },
      {
        q: "क्या वॉटरमार्क वाली PDF अपलोड होती है?",
        a: "नहीं। टेक्स्ट इसी ब्राउज़र में पेजों पर लगता है। पासवर्ड वाली फाइल पहले अनलॉक करें।",
      },
      {
        q: "Can I write Hindi text as the watermark?",
        a: "Use text your browser can draw. If a character is missing, the preview will show it before you download. Check every page.",
      },
      {
        q: "Will the watermark remove existing signatures?",
        a: "It adds visible text on top of page content. It does not certify or remove a cryptographic signature. Keep the original if you need an unwatermarked copy.",
      },
    ],
  },
  "pdf-page-numbers": {
    titleEnBoost: "Add Page Numbers to PDF Free — On Your Device India",
    descriptionEnBoost:
      "Insert sequential page numbers on an unlocked PDF locally and download the numbered copy.",
    titleHi: "PDF में पेज नंबर लगाएं — मुफ़्त, डिवाइस पर",
    descriptionHi:
      "अनलॉक PDF के हर पेज पर क्रम से पेज नंबर जोड़ें और फाइल डाउनलोड करें। अपलोड नहीं होती।",
    keywords: [
      "add page numbers to PDF",
      "PDF page number",
      "PDF पेज नंबर",
      "number PDF pages free",
      "PDF pagination India",
    ],
    faqs: [
      {
        q: "How do I add page numbers to a PDF?",
        a: "Upload an unlocked PDF, turn on page numbers, set the starting number, and export. Check the preview so numbers do not cover important text.",
      },
      {
        q: "क्या पेज नंबर 1 के अलावा से शुरू हो सकते हैं?",
        a: "हाँ। शुरुआती नंबर आप चुन सकते हैं। फाइल ब्राउज़र में ही रहती है।",
      },
      {
        q: "Do existing page numbers get removed?",
        a: "No. This draws a new number. If the PDF already has numbers in the page image, you may see both. Crop or cover the old mark in a different tool if the notice needs a clean page.",
      },
      {
        q: "Is a password-protected PDF supported?",
        a: "No. Remove the open password first, or use a copy you are allowed to edit. Processing stays on this device.",
      },
    ],
  },
  "handwritten-declaration-resizer": {
    titleEnBoost: "Handwritten Declaration Resizer — IBPS, SBI & Bank Exam India",
    descriptionEnBoost:
      "Resize a scanned handwritten declaration toward the pixel size and KB range in your bank or govt exam notice. Default guide is 800×400 px JPG, 50–100 KB. Confirm your notification.",
    titleHi: "हस्तलिखित घोषणा रिसाइज — IBPS, SBI और बैंक परीक्षा",
    descriptionHi:
      "हाथ से लिखी घोषणा को नोटिस वाले पिक्सेल और KB में लाएं। आम गाइड 800×400 पिक्सेल JPG, 50–100 KB है। अपनी अधिसूचना जरूर देखें।",
    keywords: [
      "handwritten declaration resizer",
      "IBPS declaration size",
      "SBI declaration 800x400",
      "हस्तलिखित घोषणा",
      "bank exam declaration KB",
      "फोटो छोटा करना",
    ],
    faqs: [
      {
        q: "What size is a handwritten declaration for IBPS or SBI?",
        a: "Many bank notices have asked for a JPG around 800×400 pixels and about 50–100 KB, on white paper in black ink. Your advertisement or corrigendum can differ. Enter the figures from that PDF.",
      },
      {
        q: "घोषणा पत्र का फोटो कैसे छोटा करें?",
        a: "सफेद कागज पर काली स्याही से लिखी घोषणा का स्कैन अपलोड करें। टूल डिवाइस पर रिसाइज करता है। शब्द पूरे और साफ दिखें, तभी डाउनलोड करें।",
      },
      {
        q: "Which format should I upload?",
        a: "Use a JPG, PNG, or WebP scan. Most bank portals want the final file as JPG inside their KB window. This page does not submit the form for you.",
      },
      {
        q: "Does the declaration leave my device?",
        a: "No. Resizing runs locally. The default 800×400 and 50–100 KB values are a starting guide, not a substitute for the notice.",
      },
    ],
  },
  "thumb-impression-resizer": {
    titleEnBoost: "Thumb Impression Resizer — Left Thumb Photo for Bank Exams India",
    descriptionEnBoost:
      "Resize a scanned left thumb impression to the pixel size and KB range in your exam notice. Default guide is 240×240 px JPG, 20–50 KB. Verify before you upload.",
    titleHi: "अंगूठे का निशान रिसाइज — बैंक परीक्षा के लिए लेफ्ट थंब",
    descriptionHi:
      "बायें अंगूठे के निशान को नोटिस वाले पिक्सेल और KB में लाएं। आम गाइड 240×240 पिक्सेल JPG, 20–50 KB है। अपलोड से पहले निर्देश देखें।",
    keywords: [
      "thumb impression resizer",
      "left thumb impression size",
      "IBPS thumb impression KB",
      "अंगूठा निशान साइज",
      "bank exam thumb photo",
      "फोटो छोटा करना",
    ],
    faqs: [
      {
        q: "What size should a left thumb impression be for a bank exam?",
        a: "A common instruction is a square JPG near 240×240 pixels and roughly 20–50 KB, scanned on white paper. Use the exact range in your IBPS, SBI, or other notification.",
      },
      {
        q: "अंगूठे का निशान कैसे अपलोड करें?",
        a: "साफ सफेद कागज पर निशान लगाकर स्कैन करें, फिर इस टूल में पिक्सेल और KB सेट करें। फाइल डिवाइस पर रहती है। धुंधला निशान पोर्टल अस्वीकार कर सकता है।",
      },
      {
        q: "Which format is accepted?",
        a: "Most forms want JPG. If the notice says PNG or a different pixel size, follow that. The default here is only a starting point.",
      },
      {
        q: "Is the thumb scan uploaded to ContentVerse?",
        a: "No. The image is resized in your browser. Download it and upload only on the official application website.",
      },
    ],
  },
  "compress-image": {
    titleEnBoost: "Compress Image to Any KB Free — Exam & Portal Upload India",
    descriptionEnBoost:
      "Set your own KB limit and compress JPG, PNG, or WebP in the browser. Use this when the form is not exactly 20 KB or 50 KB. Check the notice, because caps change.",
    titleHi: "फोटो को अपनी KB सीमा तक छोटा करें — परीक्षा और पोर्टल",
    descriptionHi:
      "जो KB नोटिस में लिखी हो वही डालें। JPG, PNG या WebP इसी डिवाइस पर छोटी होती है। 20 या 50 KB तय न हो तो यह पेज उपयोग करें।",
    keywords: [
      "compress image to kb",
      "compress photo online India",
      "फोटो छोटा करना",
      "image compressor custom kb",
      "reduce photo size for form",
      "exam photo compressor",
    ],
    faqs: [
      {
        q: "How do I compress an image to a custom KB limit?",
        a: "Type the maximum from your form, add a JPG, PNG, or WebP, and download when the reported size fits. If the notice also fixes pixels, resize to those pixels first. " + onDevice("the smaller image"),
      },
      {
        q: "फोटो कितने केबी की करनी चाहिए?",
        a: "उतनी ही जितनी आपके मौजूदा नोटिस में लिखी है। 20 KB या 50 KB हर फॉर्म का नियम नहीं है। सीमा साल-दर-साल बदल सकती है।",
      },
      {
        q: "Why is the file still over my limit?",
        a: "PNG and a fixed pixel size can refuse a very small cap. The page shows the closest size it could reach. Do not invent a smaller dimension if the form locked the pixels.",
      },
    ],
  },
  "signature-cropper": {
    titleEnBoost: "Signature Cropper Free — Cut Ink Before SSC or Bank Resize India",
    descriptionEnBoost:
      "Crop a signature out of a page photo on your device, then resize it to the pixels and KB in your exam notice. Cropping alone does not set the file size.",
    titleHi: "सिग्नेचर क्रॉप करें — परीक्षा रिसाइज से पहले",
    descriptionHi:
      "पेज की फोटो से हस्ताक्षर काटें। KB और पिक्सेल नोटिस वाले रिसाइजर में सेट करें। फाइल डिवाइस पर रहती है।",
    keywords: [
      "signature cropper",
      "crop signature online",
      "हस्ताक्षर क्रॉप",
      "signature cut from photo",
      "SSC signature crop",
      "फोटो से सिग्नेचर काटना",
    ],
    faqs: [
      {
        q: "How do I crop a signature from a photo?",
        a: "Upload the page, drag the frame around the ink only, and export. Then resize to the width, height, and KB printed in your current notice.",
      },
      {
        q: "सिग्नेचर फोटो से कैसे काटें?",
        a: "फ्रेम को स्याही के चारों ओर रखें, सफेद किनारा थोड़ा छोड़ें, और डाउनलोड करें। लाइन वाले कागज को बाद में बैकग्राउंड क्लीनर से साफ करें।",
      },
      {
        q: "Does cropping make the signature 10 KB?",
        a: "No. This page only cuts the image. The exam’s KB and pixel rules are applied in the signature resizer, and those rules change by notification.",
      },
    ],
  },
  "photo-signature-merge": {
    titleEnBoost: "Merge Photo and Signature Free — Only If the Form Asks India",
    descriptionEnBoost:
      "Place a portrait and a signature in one JPG when the notice wants a single file. Keep them separate when the form has two upload boxes.",
    titleHi: "फोटो और सिग्नेचर एक फाइल में — जब फॉर्म मांगे",
    descriptionHi:
      "नोटिस एक संयुक्त फाइल मांगे तभी फोटो के नीचे हस्ताक्षर रखें। दो अपलोड बॉक्स हों तो फाइलें अलग रखें।",
    keywords: [
      "merge photo and signature",
      "photo signature one file",
      "फोटो और सिग्नेचर जोड़ना",
      "combine photo signature JPG",
      "exam photo with signature",
    ],
    faqs: [
      {
        q: "When should I merge a photo and a signature?",
        a: "Only when your current notice or the upload box says one combined file. Most SSC, UPSC, and bank forms want two files. A merged JPG in the wrong box is a common rejection.",
      },
      {
        q: "फोटो और हस्ताक्षर एक साथ कब करें?",
        a: "जब अधिसूचना साफ-साफ एक फाइल मांगे। अलग-अलग अपलोड हों तो मर्ज न करें। नियम हर परीक्षा और साल में बदल सकते हैं।",
      },
      {
        q: "Does the merge set the KB size?",
        a: "No. Resize each part to the notice first, then merge. The combined JPG has its own size. Compress it only to the cap that same notice allows, and check that both the face and the ink are still clear.",
      },
    ],
  },
  "organize-pdf": {
    titleEnBoost: "Organize PDF Pages Free — Reorder, Rotate, Remove on Your Device",
    descriptionEnBoost:
      "Reorder, rotate, or drop pages in an unlocked PDF in your browser. The export keeps page content and omits live form fields and bookmarks.",
    titleHi: "PDF पेज व्यवस्थित करें — क्रम, घुमाव, हटाना",
    descriptionHi:
      "अनलॉक PDF के पेज क्रम बदलें, घुमाएं या हटाएं। फाइल ब्राउज़र में रहती है। फॉर्म फील्ड और बुकमार्क एक्सपोर्ट में नहीं जाते।",
    keywords: [
      "organize PDF pages",
      "reorder PDF online",
      "PDF पेज क्रम",
      "rearrange PDF India",
      "sort PDF pages free",
    ],
    faqs: [
      {
        q: "How do I reorder pages in a PDF?",
        a: "Open an unlocked PDF, move pages using the original page numbers as a guide, and download the new file. Keep the original if you still need fillable fields.",
      },
      {
        q: "PDF के पेज कैसे व्यवस्थित करें?",
        a: "पेज ऊपर-नीचे करें, गलत पेज हटाएं, और नई PDF डाउनलोड करें। काम इसी डिवाइस पर होता है। पासवर्ड वाली फाइल पहले खोलें।",
      },
      {
        q: "Will this shrink the PDF to a portal limit?",
        a: "No. Organising does not target a megabyte cap. Caps change by portal and year. Compress the finished PDF only if the current instructions set a size.",
      },
    ],
  },
  "edit-pdf": {
    titleEnBoost: "Edit PDF Free — Watermark, Page Numbers, Signature Image India",
    descriptionEnBoost:
      "Add a text watermark, page numbers, or a signature image to an unlocked PDF on your device. The image is not a digital signature or DSC.",
    titleHi: "PDF एडिट — वॉटरमार्क, पेज नंबर, सिग्नेचर इमेज",
    descriptionHi:
      "अनलॉक PDF पर वॉटरमार्क, पेज नंबर या हस्ताक्षर की तस्वीर लगाएं। यह डिजिटल सिग्नेचर या DSC नहीं है।",
    keywords: [
      "edit PDF online",
      "sign PDF with image",
      "PDF वॉटरमार्क",
      "add signature image to PDF",
      "PDF editor India free",
    ],
    faqs: [
      {
        q: "Can I sign a PDF in the browser?",
        a: "You can place a picture of your signature on the page. That is not a digital signature certificate, Aadhaar eSign, or DSC. If the other party requires a licensed token, this export will not satisfy that.",
      },
      {
        q: "क्या PDF पर हस्ताक्षर लग सकता है?",
        a: "हस्ताक्षर की इमेज पेज पर रखी जा सकती है। यह क्रिप्टोग्राफिक सिग्नेचर नहीं है। फाइल डिवाइस पर रहती है।",
      },
      {
        q: "Does removing PDF properties hide Aadhaar or account numbers?",
        a: "No. Properties are title and author fields. Text and images on the pages stay visible. Use image redaction when you need to cover an ID number, and keep the original if you still need the unedited file.",
      },
    ],
  },
  "scan-to-pdf": {
    titleEnBoost: "Scan to PDF Free — Phone Photos to A4 PDF on Your Device India",
    descriptionEnBoost:
      "Turn page photos into a multi-page A4 PDF with enhanced or black-and-white tone. No OCR and no upload. Compress afterward if a portal sets a size cap.",
    titleHi: "स्कैन टू PDF — फोन फोटो से A4 PDF",
    descriptionHi:
      "पेज की फोटो से A4 PDF बनाएं। OCR नहीं होता और फाइल अपलोड नहीं होती। पोर्टल की साइज सीमा अलग से जांचें।",
    keywords: [
      "scan to PDF",
      "photo to PDF scanner",
      "दस्तावेज़ स्कैन PDF",
      "mobile scanner to PDF India",
      "JPG to scanned PDF",
    ],
    faqs: [
      {
        q: "How do I scan a document to PDF?",
        a: "Photograph the pages in order, choose Enhanced or Black & White, and download an A4 PDF. The PDF has no text layer, so you cannot search or copy the words.",
      },
      {
        q: "फोटो से PDF स्कैन कैसे बनाएं?",
        a: "पेज की साफ फोटो क्रम में जोड़ें और PDF डाउनलोड करें। काम ब्राउज़र में होता है। धुंधली फोटो तेज नहीं होगी।",
      },
      {
        q: "Will the PDF meet an exam upload limit?",
        a: "This page does not target a KB or MB cap. Those caps change by programme and year. If the download is too large, use Compress PDF and re-check the current notice. If the portal wants JPG, do not upload this PDF.",
      },
    ],
  },
};
