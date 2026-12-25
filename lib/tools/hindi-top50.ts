/**
 * Top 50 high-intent Indian tools with Devanagari + Hinglish SEO titles & descriptions.
 * Keeps Hindi localization focused on genuine high-demand search queries.
 */

export type TopHindiToolEntry = {
  path: string;
  titleHi: string;
  descriptionHi: string;
};

export const TOP_50_HINDI_TOOLS: TopHindiToolEntry[] = [
  { path: "/tools/docverse/compress-image-20kb", titleHi: "फोटो 20KB कैसे करें (Online Image Compressor)", descriptionHi: "सरकारी फॉर्म के लिए फोटो और सिग्नेचर को 20 KB से कम साइज़ में बदलें।" },
  { path: "/tools/docverse/compress-image-50kb", titleHi: "फोटो 50KB में कंप्रेस करें", descriptionHi: "SSC, UPSC और कॉलेज फॉर्म के लिए इमेज 50 KB में करें।" },
  { path: "/tools/docverse/compress-image-100kb", titleHi: "फोटो 100KB में कंप्रेस करें", descriptionHi: "ब्राउज़र में बिना क्वालिटी खोए फोटो 100 KB तक घटाएँ।" },
  { path: "/tools/docverse/passport-photo", titleHi: "पासपोर्ट साइज़ फोटो मेकर (नाम व तारीख के साथ)", descriptionHi: "घर बैठे पासपोर्ट और स्टाम्प साइज़ फोटो शीट बनाएँ।" },
  { path: "/tools/docverse/resize-signature", titleHi: "सिग्नेचर रिसाइज़र (10–20 KB सरकारी फॉर्म)", descriptionHi: "फॉर्म अपलोड के लिए हस्ताक्षर का सही आकार और KB सेट करें।" },
  { path: "/tools/docverse/exam-documents", titleHi: "सरकारी परीक्षा फोटो व सिग्नेचर टूल", descriptionHi: "SSC, UPSC, IBPS, Railway, NEET के लिए सटीक फोटो तैयार करें।" },
  { path: "/tools/docverse/aadhaar-masking", titleHi: "आधार कार्ड मास्किंग टूल (Privacy Safe)", descriptionHi: "दस्तावेज़ शेयर करने से पहले आधार के पहले 8 अंक सुरक्षित छुपाएँ।" },
  { path: "/tools/compress-pdf", titleHi: "PDF का साइज़ कम करें (KB / MB)", descriptionHi: "बड़ी PDF फाइल को 100 KB या 200 KB में कंप्रेस करें।" },
  { path: "/tools/merge-pdf", titleHi: "दो या अधिक PDF जोड़ें (Merge PDF)", descriptionHi: "कई PDF फाइलों को एक क्रम में जोड़कर डाउनलोड करें।" },
  { path: "/tools/split-pdf", titleHi: "PDF से पेज अलग करें (Split PDF)", descriptionHi: "PDF के चुने हुए पेज निकालकर नई फाइल बनाएँ।" },
  { path: "/tools/images-to-pdf", titleHi: "JPG / PNG फोटो से PDF बनाएँ", descriptionHi: "डॉक्यूमेंट्स की फोटो से साफ A4 PDF तैयार करें।" },
  { path: "/tools/emi-calculator", titleHi: "लोन EMI कैलकुलेटर (Home, Car, Personal)", descriptionHi: "मासिक किस्त, कुल ब्याज और भुगतान चार्ट तुरंत देखें।" },
  { path: "/tools/sip-calculator", titleHi: "SIP कैलकुलेटर — म्यूचुअल फंड रिटर्न", descriptionHi: "मासिक निवेश से भविष्य का फंड और रिटर्न गणना करें।" },
  { path: "/tools/gst-calculator", titleHi: "GST कैलकुलेटर (5%, 12%, 18%, 28%)", descriptionHi: "किसी भी राशि में GST जोड़ें या रिवर्स GST निकालें।" },
  { path: "/tools/finance/ctc-salary-breakup", titleHi: "CTC से इन-हैंड सैलरी कैलकुलेटर", descriptionHi: "PF, टैक्स और कटौती के बाद हर महीने मिलने वाली सैलरी जानें।" },
  { path: "/tools/finance/hra-rent-receipt-generator", titleHi: "HRA रेंट रसीद जनरेटर (टैक्स प्रूफ)", descriptionHi: "इनकम टैक्स छूट के लिए मकान किराया रसीद और PAN नियम जाँचें।" },
  { path: "/tools/finance/epf-eps-split-calculator", titleHi: "PF और EPS पेंशन विभाजन कैलकुलेटर", descriptionHi: "12% कर्मचारी PF, 3.67% EPF और 8.33% EPS पेंशन की सटीक गणना।" },
  { path: "/tools/finance/pay-commission-salary", titleHi: "7th / 8th पे कमीशन सैलरी कैलकुलेटर", descriptionHi: "बेसिक पे, DA, HRA और TA के साथ सरकारी सैलरी अनुमान देखें।" },
  { path: "/tools/finance/elss-tax-saving", titleHi: "ELSS टैक्स सेविंग (80C) कैलकुलेटर", descriptionHi: "80C टैक्स बचत और 3 साल लॉक-इन के बाद संभावित रिटर्न देखें।" },
  { path: "/tools/finance/atal-pension-yojana", titleHi: "अटल पेंशन योजना (APY) कैलकुलेटर", descriptionHi: "उम्र के अनुसार ₹1,000 से ₹5,000 मासिक पेंशन योगदान जानें।" },
  { path: "/tools/india/regional-land-units", titleHi: "बीघा, बिस्वा, कट्ठा, मरला जमीन कन्वर्टर", descriptionHi: "UP, बिहार, बंगाल, पंजाब की क्षेत्रीय जमीन को वर्ग फुट व एकड़ में बदलें।" },
  { path: "/tools/india/fastag-toll-estimator", titleHi: "FASTag और हाईवे टोल खर्च कैलकुलेटर", descriptionHi: "कार, SUV या ट्रक के लिए हाईवे टोल और ईंधन खर्च का अनुमान।" },
  { path: "/tools/india/indian-id-renewal-planner", titleHi: "पासपोर्ट और ड्राइविंग लाइसेंस नवीनीकरण कैलकुलेटर", descriptionHi: "पासपोर्ट 6-माह नियम और रिन्यूअल तारीख तुरंत जाँचें।" },
  { path: "/tools/business/upi-qr-payment-link-calc", titleHi: "दुकानदार UPI QR कोड और स्टैंडी मेकर", descriptionHi: "अपनी दुकान के नाम और UPI ID के साथ प्रिंटेबल QR स्टैंडी बनाएँ।" },
  { path: "/tools/education/jee-percentile-rank-estimator", titleHi: "JEE Main पर्सेंटाइल से रैंक अनुमानक", descriptionHi: "NTA पर्सेंटाइल के आधार पर संभावित All India Rank देखें।" },
  { path: "/tools/education/cbse-best-of-five-pct", titleHi: "CBSE कक्षा 10 / 12 बेस्ट ऑफ 5 प्रतिशत कैलकुलेटर", descriptionHi: "6 विषयों में से शीर्ष 5 अंकों का बोर्ड प्रतिशत निकालें।" },
  { path: "/tools/text/kruti-dev-unicode", titleHi: "Kruti Dev से Unicode (Mangal) कन्वर्टर", descriptionHi: "कृति देव और मंगल फॉन्ट टेक्स्ट को एक क्लिक में बदलें।" },
  { path: "/tools/text/voice-to-text", titleHi: "हिन्दी बोलकर टाइप करें (Voice Typing)", descriptionHi: "माइक से बोलकर तुरंत हिन्दी टेक्स्ट लिखें और कॉपी करें।" },
  { path: "/gold-rate-today", titleHi: "आज सोने का भाव (22K, 24K Gold Rate Today)", descriptionHi: "भारत के प्रमुख शहरों में आज 10 ग्राम सोने की ताज़ा कीमत देखें।" },
  { path: "/silver-rate-today", titleHi: "आज चांदी का भाव (Silver Rate Today)", descriptionHi: "1 ग्राम, 10 ग्राम और 1 किलो चांदी की ताज़ा कीमत देखें।" },
  { path: "/today", titleHi: "आज की खबरें, पंचांग और गोल्ड रेट (Today Hub)", descriptionHi: "एक पेज पर आज का पंचांग, सोना-चांदी भाव, मार्केट और टॉप 5 खबरें।" },
  { path: "/sarkari-tracker", titleHi: "सरकारी परीक्षा, एडमिट कार्ड और रिजल्ट ट्रैकर", descriptionHi: "SSC, UPSC, रेलवे, बैंकिंग के आधिकारिक लिंक और फॉर्म टूल्स।" },
  { path: "/languageverse", titleHi: "भाषावर्स — हिन्दी टाइपिंग, कीबोर्ड और ऑडियो अनुवाद", descriptionHi: "अंग्रेजी से हिन्दी टाइपिंग, वर्चुअल कीबोर्ड और वॉइस ट्रांसलेशन।" },
  { path: "/dailyverse", titleHi: "डेलीवर्स — आज का पंचांग, तिथि और राहुकाल", descriptionHi: "अपने शहर का पंचांग, शुभ मुहूर्त, सूर्योदय और दैनिक क्विज़ देखें।" },
  { path: "/tools/age-calculator", titleHi: "उम्र कैलकुलेटर (Age Calculator)", descriptionHi: "जन्मतिथि से साल, महीने और दिनों में सटीक उम्र निकालें।" },
];
