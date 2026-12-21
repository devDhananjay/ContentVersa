import type { ToolGuide } from "@/lib/tools/tool-guide-types";

/**
 * Long-form guides for Verse hubs. Child tool pages keep their own FAQs;
 * these pages explain which tool to open and what the hub does not promise.
 */
export const HUB_SEO_GUIDES: Record<string, ToolGuide> = {
  documentverse: {
    intro:
      "DocumentVerse is ContentVerse’s browser studio for the photo and PDF sizes Indian exam, passport, and bank forms actually ask for. Compress a portrait toward 20 KB or 50 KB, crop a passport or stamp sheet, mask an Aadhaar image, and tidy a PDF without sending the file to a server. Portal limits change with each notification, so treat the download as a draft you still check against the current notice.",
    sections: [
      {
        heading: "How to compress a photo to an exact KB",
        paragraphs: [
          "Start with the compressor that matches the ceiling written on your form. The 20 KB page is the usual search for SSC-style uploads, and the 50 KB page is a common passport or document cap. The custom compressor is for a limit that is not one of those presets.",
          "JPG and WebP can trade quality for size. PNG keeps transparency and often needs fewer pixels before it will fit a tight cap. If the notice also fixes width and height, set those pixels first, then compress. A file that is under the maximum but below a minimum KB can still be rejected.",
        ],
        bullets: [
          "20 KB and under: compress-image-20kb, often searched as फोटो 20 केबी",
          "50 KB and under: compress-image-50kb, often searched as फोटो 50 केबी",
          "Any other ceiling: compress-image, then type the KB from the notice",
          "If the preview is soft, stop. A blurry face fails more portals than a file that is a few KB over",
        ],
      },
      {
        heading: "Passport photo, stamp size, signature, and Aadhaar",
        paragraphs: [
          "Passport-size and stamp-size are not the same crop. Indian passport photographs are commonly a square portrait; many stamp requests start at 2.0 × 2.5 cm. Visa, SSC, NEET, and university forms publish their own millimetres, background, and KB window, and those numbers change by year and corrigendum.",
          "Use the signature resizer only after you crop the ink. Mask Aadhaar when you must share a photo of the card: cover the first 8 digits and the QR if the recipient does not need them. Masking an image is not a substitute for a UIDAI masked Aadhaar download, and a counter may still ask to see the full number in person.",
        ],
      },
      {
        heading: "When to use the PDF tools",
        paragraphs: [
          "Use Organize, Rotate, or Scan to PDF when the portal wants a PDF of marksheets, a hall ticket, or a signed page. Merge, split, and compress PDF live on their own pages if you already have a PDF and only need to join or shrink it. Edit PDF can place a visible signature image; that image is not a digital signature certificate.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Image compression, crops, Aadhaar boxes, and the PDF tools listed on this hub run in your browser. The original stays where you picked it. Download the result and upload it only on the official site. Do not use a shared computer for Aadhaar, signatures, or exam photos.",
        ],
      },
    ],
    examples: [
      {
        title: "SSC-style photo searched as फोटो 20 केबी",
        body: "A phone portrait is several megabytes. Open Compress to 20 KB, preview the face, and download only if the reported size fits the current SSC or state notice. If that notice also demands a pixel size, resize to those pixels before you chase 20 KB. The same candidate may need a different cap next year.",
      },
      {
        title: "Aadhaar scan before sharing on WhatsApp",
        body: "Open Aadhaar masking, draw boxes over the first 8 digits and the QR, and export a flattened PNG. Share that copy, and keep the unmasked photo private. This does not enrol or update Aadhaar on uidai.gov.in.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/compress-image-20kb", label: "Compress photo to 20 KB" },
      { href: "/tools/docverse/compress-image-50kb", label: "Compress photo to 50 KB" },
      { href: "/tools/docverse/passport-photo", label: "Passport size photo maker" },
      { href: "/tools/docverse/stamp-size-photo", label: "Stamp size photo maker" },
      { href: "/tools/docverse/aadhaar-masking", label: "Aadhaar masking" },
      { href: "/tools/docverse/exam-documents", label: "Exam photo and signature desk" },
      { href: "/examverse", label: "ExamVerse — scores, age and typing" },
      { href: "/tools/merge-pdf", label: "Merge PDF" },
    ],
    faqs: [
      {
        q: "How do I compress an image to 20 KB for an Indian exam form?",
        a: "Open the 20 KB compressor, add a JPG, PNG, or WebP, and download when the preview is still readable and the size matches your current notification. Many portals have used a 20 KB cap, but the limit is not universal and can change in a corrigendum.",
      },
      {
        q: "फोटो 20 केबी कैसे करें?",
        a: "DocumentVerse पर Compress to 20 KB खोलें, फोटो चुनें, और प्रीव्यू में चेहरा साफ दिखे तभी डाउनलोड करें। SSC या बैंक नोटिस में KB के साथ पिक्सेल भी लिखा हो तो पहले वही साइज रखें। फाइल आपके डिवाइस पर ही छोटी होती है।",
      },
      {
        q: "How do I make a passport size photo online?",
        a: "Use the passport photo tool and enter the millimetres or pixels printed on your form. A common Indian passport print is a square colour portrait on a plain light background, but visa and exam forms differ. Print an A4 sheet at 100% or Actual size and measure one photo before you submit it.",
      },
      {
        q: "आधार मास्क कैसे करें?",
        a: "Aadhaar masking टूल में कार्ड की फोटो खोलें, पहले 8 अंक और जरूरत हो तो QR पर काला बॉक्स खींचें, और PNG डाउनलोड करें। यह UIDAI पोर्टल पर मास्क्ड आधार डाउनलोड करने का विकल्प नहीं है।",
      },
      {
        q: "Which tool is for stamp size, and which is for passport size?",
        a: "Stamp size on this hub starts at 2.0 × 2.5 cm. Passport size is a separate crop you set from the form, often square. If the form names both, make two files. Do not upload a stamp crop where a passport photograph is required.",
      },
      {
        q: "Are my photos and PDFs uploaded?",
        a: "No. The tools on DocumentVerse process files in the browser. You download the result yourself. Still avoid public devices for ID images.",
      },
    ],
  },

  salaryverse: {
    intro:
      "SalaryVerse turns an Indian CTC into an estimated in-hand figure and shows how old and new tax regimes, EPF, gratuity, and Professional Tax change the number. It is built for offer letters, appraisal talks, and full-and-final planning. The output is an estimate from the rules version loaded in the studio, not a Form 16 or a filed return.",
    sections: [
      {
        heading: "How to estimate CTC to in-hand",
        paragraphs: [
          "Enter annual CTC, the basic percentage, HRA, PF, monthly Professional Tax, and the monthly TDS you expect. In-hand is what remains after employee PF, Professional Tax, and tax. Employer PF and gratuity sit inside CTC and are not paid to you every month.",
          "If you only know basic, DA, and HRA from a government-style slip, use the take-home calculator. If you only need slab tax, use the salary tax calculator. Come back here when you need the full breakup, a regime chart, FnF, or two offers side by side.",
        ],
        bullets: [
          "CTC breakup and monthly in-hand: this studio, or the CTC calculator",
          "Old vs new regime tax: salary tax calculator, then bring the TDS back here",
          "Hike percentage: salary hike calculator",
          "Exit pay: gratuity, leave encashment, and notice buyout on the related cards",
        ],
      },
      {
        heading: "Old regime, new regime, and Professional Tax",
        paragraphs: [
          "The new regime is the default for recent years and uses lower slab rates with fewer deductions. The old regime can still win when HRA, Section 80C, 80D, and home-loan interest are large. Slabs, rebate, and standard deduction are revised in the Union Budget, so re-check the financial year labelled in the tool before you sign a declaration.",
          "Professional Tax is a state levy with its own monthly cap. A ₹200 guess is only a placeholder. Use the amount your employer deducts in that state.",
        ],
      },
      {
        heading: "When to open a child calculator",
        paragraphs: [
          "Use HRA exemption when rent and basic are the question, gratuity when service is five years or more, and NPS when you are projecting retirement rather than this month’s credit. SalaryVerse does not replace the EPFO passbook or the income-tax e-filing calculator.",
        ],
      },
      {
        heading: "Privacy and what this is not",
        paragraphs: [
          "Figures you type stay in the page so you can compare offers. ContentVerse does not file your ITR, generate a statutory payslip, or know your employer’s special allowance rules. Confirm TDS with payroll and the Income Tax Department before you rely on a rupee figure for a loan or a resignation.",
        ],
      },
    ],
    examples: [
      {
        title: "₹12 lakh CTC, private offer",
        body: "Put 12,00,000 as CTC, keep basic near 40% unless the letter says otherwise, add your state’s Professional Tax, and type the monthly tax from the regime you will actually choose. The highlighted in-hand is an estimate. Run the salary tax calculator if you have not decided old vs new yet.",
      },
      {
        title: "Two offers in different states",
        body: "A higher CTC in a state with Professional Tax and a larger PF wage can credit less cash than a slightly lower CTC elsewhere. Compare both in the offer studio, then read gratuity and notice buyout only if you are leaving a job to join.",
      },
    ],
    relatedLinks: [
      { href: "/tools/finance/ctc-salary-breakup", label: "CTC to in-hand salary breakup" },
      { href: "/tools/salary-tax-calculator", label: "Old vs new regime tax calculator" },
      { href: "/tools/take-home-calculator", label: "Take-home from basic, DA and HRA" },
      { href: "/tools/finance/hra-exemption", label: "HRA exemption calculator" },
      { href: "/tools/finance/gratuity", label: "Gratuity calculator" },
      { href: "/tools/finance/salary-hike", label: "Salary hike calculator" },
      { href: "/tools/epf-calculator", label: "EPF calculator" },
    ],
    faqs: [
      {
        q: "CTC से इन-हैंड सैलरी कितनी मिलेगी?",
        a: "सालाना CTC, बेसिक, HRA, PF, प्रोफेशनल टैक्स और अनुमानित मासिक TDS भरें। इन-हैंड वह राशि है जो कर्मचारी PF, PT और टैक्स के बाद बचती है। नतीजा अनुमान है, सैलरी स्लिप नहीं।",
      },
      {
        q: "What is the difference between CTC and in-hand salary?",
        a: "CTC includes employer costs such as employer PF and, when you include it, gratuity. In-hand is the cash estimate after employee PF, Professional Tax, and income-tax TDS. The same CTC produces different take-home under the old and new regimes.",
      },
      {
        q: "Which is better, old regime or new regime?",
        a: "There is no single answer. The new regime suits many people with few deductions. The old regime can still be lower tax if HRA, 80C, 80D, or housing-loan interest is high. Compare both for your year, then tell your employer. This page does not file the choice.",
      },
      {
        q: "नया और पुराना टैक्स रेजिम में क्या फर्क है?",
        a: "नए रेजिम में स्लैब कम हैं और छूटें सीमित हैं। पुराने में HRA, 80C और होम लोन जैसी कटौती मिल सकती है। स्लैब बजट में बदलते हैं, इसलिए टूल पर लिखे वित्तीय वर्ष को incometax.gov.in से मिला लें।",
      },
      {
        q: "Does SalaryVerse include PF, Professional Tax, gratuity, and FnF?",
        a: "Yes as estimates: EPF/EPS style contributions, state Professional Tax you enter, gratuity, and full-and-final lines such as leave encashment. Actual FnF depends on your appointment letter, notice period, and the Payment of Gratuity Act rules that apply to your employer.",
      },
      {
        q: "Can I compare two job offers here?",
        a: "Yes. Use the offer comparison in this studio for CTC, in-hand, and tax side by side. For a single breakup without the charts, the CTC calculator is enough. For a govt-style basic plus DA slip, use the take-home calculator.",
      },
    ],
    ymylKind: "tax",
  },

  examverse: {
    intro:
      "ExamVerse collects the calculators and practice tools students use while filling SSC, UPSC, IBPS, RRB, NEET, and board forms. Score a paper with negative marking, check age against a notice, and practise English or Hindi typing. Photo size and signature files are prepared in DocumentVerse, because a score calculator cannot resize an image.",
    sections: [
      {
        heading: "How to use the exam desk",
        paragraphs: [
          "Pick the job that matches the question. Negative marking and raw score belong in the score tools. SGPA and CGPA belong with the education calculators. Age eligibility belongs on the exam age tool, using the cut-off date printed in that recruitment’s notification, not a generic birthday.",
          "Typing practice supports English and Hindi layouts such as Unicode, InScript, and Remington. It measures speed on this site. It is not the SSC or Staff Selection Commission’s own test window, and it does not convert Kruti Dev fonts. Font conversion lives in LanguageVerse.",
        ],
      },
      {
        heading: "When to leave ExamVerse for another hub",
        paragraphs: [
          "Open DocumentVerse when the notice asks for a photo under 20 KB or 50 KB, a passport crop, a signature in pixels, or a masked Aadhaar. Open the govt jobs list when you need the official apply link. Open LanguageVerse when the task is an आवेदन पत्र or a Kruti Dev file rather than words per minute.",
        ],
        bullets: [
          "Photo, signature, declaration: DocumentVerse exam desk",
          "Age on the closing date: exam age eligibility",
          "WPM practice: typing speed test",
          "Marks, attendance, CGPA: education tools",
        ],
      },
      {
        heading: "Limits that change every cycle",
        paragraphs: [
          "Negative marks, qualifying marks, and age relaxation differ by exam, post, and category, and corrigenda overwrite the original PDF. ExamVerse can apply a rule you enter or a preset that was reviewed for a past notice. Always read the PDF for your cycle before you pay a fee.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Scores and typing text you practise here are for preparation. Do not paste a real application password or Aadhaar number into a practice box. Upload exam photos only through DocumentVerse on your own device, then submit them on the official portal.",
        ],
      },
    ],
    examples: [
      {
        title: "SSC-style paper with negative marks",
        body: "Enter attempted, correct, and the penalty fraction from the notice (often 0.25 or 0.50, but not always). The tool shows a score estimate. It does not know normalisation or the shift’s actual key if the commission has not published one.",
      },
      {
        title: "Photo after the age check",
        body: "Once age and the post look eligible on the notice, open the exam document desk and set the photo and signature sizes from that same PDF. A 20 KB tool is only right when the notice says 20 KB.",
      },
    ],
    relatedLinks: [
      { href: "/jobs/tools/exam-age-eligibility", label: "Exam age eligibility calculator" },
      { href: "/jobs/tools/typing-speed-test", label: "English and Hindi typing test" },
      { href: "/tools/docverse/exam-documents", label: "Exam photo and signature desk" },
      { href: "/tools/docverse/compress-image-20kb", label: "Compress photo to 20 KB" },
      { href: "/tools/education/cgpa-percentage", label: "CGPA to percentage" },
      { href: "/documentverse", label: "DocumentVerse" },
      { href: "/languageverse", label: "LanguageVerse — Hindi typing and Kruti Dev" },
      { href: "/jobs/govt", label: "Government job notices" },
    ],
    faqs: [
      {
        q: "How do I calculate a score with negative marking?",
        a: "Enter the number of correct and wrong answers and the penalty from your exam’s instructions. A common penalty is one-fourth of a mark, but some papers use one-third or no negative marks. The result is arithmetic, not an official result.",
      },
      {
        q: "हिंदी टाइपिंग टेस्ट कहाँ दें?",
        a: "ExamVerse के टाइपिंग स्पीड टेस्ट में हिंदी या अंग्रेज़ी अभ्यास करें। यह SSC की आधिकारिक परीक्षा नहीं है। कृति देव फॉन्ट बदलना हो तो LanguageVerse का कन्वर्टर खोलें।",
      },
      {
        q: "How do I check age for a government exam?",
        a: "Use the exam age tool with your date of birth and the cut-off date in the notification. Category relaxation is only valid when that notice grants it. A generic age calculator does not apply OBC, SC, ST, or PwBD rules by itself.",
      },
      {
        q: "परीक्षा फोटो और सिग्नेचर किस टूल से बनाएं?",
        a: "DocumentVerse का एग्जाम डॉक्यूमेंट डेस्क खोलें और नोटिस के पिक्सेल व KB भरें। फोटो 20 केबी या 50 केबी वाला पेज तभी चुनें जब अधिसूचना में वही सीमा हो।",
      },
      {
        q: "Is the typing test the same as Hindi voice typing?",
        a: "No. The typing test scores keyboard input. Voice typing and Kruti Dev conversion are in LanguageVerse. Use the test to practise speed, and LanguageVerse to produce a Hindi document.",
      },
      {
        q: "Does ExamVerse submit my application?",
        a: "No. It helps you calculate, practise, and prepare files. Applications are submitted only on the commission or board website linked from the notice.",
      },
    ],
  },

  languageverse: {
    intro:
      "LanguageVerse is the Hindi and Indian-language desk: phonetic typing from an English keyboard, a Devanagari on-screen keyboard, voice typing, Kruti Dev to Unicode, and ready आवेदन पत्र drafts. It is for letters, forms, and office files on your device. Exam words-per-minute practice stays on ExamVerse so the two jobs are not mixed up.",
    sections: [
      {
        heading: "How to type Hindi from English",
        paragraphs: [
          "Open the English-to-Hindi translator or the phonetic typing flow and type the sound, such as namaste, then pick the Devanagari word. The virtual keyboard helps when you do not know the Roman spelling. Voice typing uses the browser’s speech recognition in Chrome or Edge and needs a microphone permission you can refuse.",
          "Output is Unicode text, which is what modern Word, Google Docs, and most government portals expect. If a file looks like broken symbols, it may be a Kruti Dev font, not a failed translation.",
        ],
      },
      {
        heading: "Kruti Dev, Mangal, and Unicode",
        paragraphs: [
          "Kruti Dev 010 stores Hindi as Latin-looking characters that only look right in that font. Unicode (often shown with Mangal or Nirmala UI) stores real Devanagari. Use the converter when an old office file must move to a current system, or when a portal rejects a Kruti Dev paste.",
          "Conversion is a character map, not a translation from English. Proofread matras. Rare symbols and typed mistakes are not corrected automatically.",
        ],
        bullets: [
          "Legacy .doc that looks wrong without Kruti Dev: convert to Unicode",
          "New आवेदन or email: type Unicode directly",
          "Speed test for a job ad: ExamVerse typing test, not this converter",
        ],
      },
      {
        heading: "When to use the letter maker",
        paragraphs: [
          "The letter tool drafts leave applications, simple formal letters, and Hindi आवेदन templates from fields you fill. Edit the result before you print it. It does not know your school’s or department’s mandatory format, reference number, or letterhead.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Text you convert or draft is handled in the browser for the Kruti Dev and letter tools. Voice typing depends on the speech engine in your browser, which may be the browser vendor’s service when you allow the microphone. Do not dictate Aadhaar numbers, passwords, or OTPs.",
        ],
      },
    ],
    examples: [
      {
        title: "छुट्टी का आवेदन",
        body: "Open the letter maker, choose a leave or Hindi application template, enter the recipient, dates, and reason, and copy the text into your document. Add the office’s subject line and your employee code if the template does not ask for them.",
      },
      {
        title: "Old Kruti Dev circular",
        body: "Paste the Kruti Dev text, convert toward Unicode, and check every line in a Unicode font. If a word breaks, fix that word by hand. Then save as a modern document so colleagues do not need Kruti Dev installed.",
      },
    ],
    relatedLinks: [
      { href: "/tools/text/kruti-dev-unicode", label: "Kruti Dev to Unicode converter" },
      { href: "/tools/text/letter-application-maker", label: "आवेदन पत्र and leave letter maker" },
      { href: "/tools/text/voice-to-text", label: "Hindi and English voice typing" },
      { href: "/tools/english-hindi-translator", label: "English to Hindi translator" },
      { href: "/jobs/tools/typing-speed-test", label: "Typing speed test" },
      { href: "/examverse", label: "ExamVerse" },
    ],
    faqs: [
      {
        q: "How do I type Hindi from an English keyboard?",
        a: "Use phonetic typing or the English-to-Hindi translator on LanguageVerse and select the Devanagari suggestion. For a printed letter, copy the Unicode text into your document. This is not the same as installing Kruti Dev.",
      },
      {
        q: "कृति देव को यूनिकोड में कैसे बदलें?",
        a: "Kruti Dev to Unicode टूल में पुराना टेक्स्ट चिपकाएँ, दिशा चुनें, और आउटपुट को मंगल या किसी यूनिकोड फ़ॉन्ट में पढ़कर जाँचें। अंग्रेज़ी से अनुवाद इस कन्वर्टर का काम नहीं है।",
      },
      {
        q: "आवेदन पत्र कैसे लिखें?",
        a: "लेटर मेकर में छुट्टी या औपचारिक आवेदन का टेम्पलेट चुनें, नाम, तारीख और कारण भरें, फिर कॉपी करें। दफ्तर का तय फॉर्मैट हो तो विषय और संदर्भ संख्या खुद जोड़ें।",
      },
      {
        q: "What is the difference between LanguageVerse and the typing test?",
        a: "LanguageVerse produces Hindi text, converts fonts, and drafts letters. The ExamVerse typing test scores speed. A Kruti Dev file will not help you in a Unicode typing test until you convert it.",
      },
      {
        q: "Does voice typing upload my recording?",
        a: "Microphone access is optional and requested by the browser. Kruti Dev conversion and the letter draft run locally. Do not speak passwords, OTPs, or ID numbers.",
      },
      {
        q: "Which font should a government portal get?",
        a: "Most current portals want Unicode Hindi, not a Kruti Dev encoding. If the instructions name a specific font file, follow that notice. The converter cannot install fonts on the government site.",
      },
    ],
  },

  businessverse: {
    intro:
      "BusinessVerse is the shop and freelancer desk for a GST or non-GST bill, a UPI QR with an amount, and a simple udhaar khata. It helps you write a document or total a day’s cash. It does not file GSTR returns, settle UPI, or replace a chartered accountant.",
    sections: [
      {
        heading: "How to make a GST bill",
        paragraphs: [
          "Open the invoice generator, choose GST or non-GST, and enter your legal name, GSTIN if you have one, the buyer, HSN or SAC if you know it, and the rate. CGST and SGST apply to supplies inside a state; IGST applies when the supply is interstate. The PDF is a draft you can share.",
          "Use the GST calculator or reverse GST tool when you only need the tax math and not a bill. Use the PAN/GSTIN checker to test whether a 15-character GSTIN has a valid checksum. A valid checksum does not prove the registration is active.",
        ],
      },
      {
        heading: "UPI QR and udhaar khata",
        paragraphs: [
          "The UPI QR tool builds a upi:// link from a VPA you type, with an optional amount and note. Customers still pay in their own UPI app. ContentVerse does not receive the money and cannot see whether they paid.",
          "Digital khata is a ledger for credit you gave and payments you received. The balance is calculated on this device. It is not a bank account, and it is not a GST sales register unless you also keep proper invoices.",
        ],
        bullets: [
          "Need a printable bill: invoice generator",
          "Need only tax on a price: GST calculator or reverse GST",
          "Need a collect code: UPI QR",
          "Need who owes the shop: digital khata",
        ],
      },
      {
        heading: "When the numbers are not official",
        paragraphs: [
          "GST rates and HSN classifications change by notification. The slabs you pick must match the product you sell. An invoice from this page does not create an IRN or an e-invoice on the NIC portal, and it does not upload to the GST portal. If e-invoicing applies to your turnover, use the government’s system.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Customer names, GSTINs, and khata lines you type are for the document you download. Do not put card numbers or UPI PINs in the note field. A QR encodes the VPA you entered; anyone who scans it can start a payment to that VPA in their app.",
        ],
      },
    ],
    examples: [
      {
        title: "A ₹1,180 grocery bill at 18%",
        body: "If the price is GST-inclusive, reverse GST shows the base and the tax. For a bill the buyer can keep, put the same figures on the invoice generator with your GSTIN and the buyer’s name. Confirm 18% is the rate for that item before you print.",
      },
      {
        title: "Udhaar of ₹500 with a UPI QR",
        body: "Record ₹500 against the customer in the khata. If they will pay now, generate a QR for your VPA and the amount. Mark the khata paid only after the money appears in your UPI app. The QR page cannot confirm the credit.",
      },
    ],
    relatedLinks: [
      { href: "/tools/business/invoice-generator", label: "GST and non-GST invoice generator" },
      { href: "/tools/business/upi-qr-generator", label: "UPI QR code with amount" },
      { href: "/tools/business/digital-khata-ledger", label: "Udhaar khata ledger" },
      { href: "/tools/gst-calculator", label: "GST calculator" },
      { href: "/tools/finance/reverse-gst", label: "Reverse GST calculator" },
      { href: "/tools/pan-gstin-checker", label: "PAN and GSTIN checksum checker" },
      { href: "/salaryverse", label: "SalaryVerse" },
    ],
    faqs: [
      {
        q: "GST bill kaise banayein?",
        a: "Invoice generator में GST चुनें, अपना GSTIN, खरीदार का नाम, सामान और दर भरें, और PDF डाउनलोड करें। यह जीएसटी रिटर्न फाइल नहीं करता और ई-इनवॉइस IRN नहीं बनाता।",
      },
      {
        q: "How do I make a UPI QR with an amount?",
        a: "Enter your UPI ID and the amount in the QR tool and download the code. The customer pays in their UPI app. ContentVerse does not hold the funds or send a settlement report.",
      },
      {
        q: "उधार खाता ऑनलाइन कैसे रखें?",
        a: "डिजिटल खाता में ग्राहक का नाम, उधार और जमा राशि लिखें। बैलेंस इसी डिवाइस पर बनता है। यह बैंक पासबुक या GST बिक्री रजिस्टर नहीं है।",
      },
      {
        q: "Is this invoice valid for input tax credit?",
        a: "Input tax credit needs a proper tax invoice and the conditions in GST law, including returns filed by the supplier. A PDF from this tool is only as good as the details you typed. Your CA or the GST portal decides credit, not this page.",
      },
      {
        q: "When should I use the GST calculator instead of the invoice?",
        a: "Use the calculator or reverse GST when you are checking a rate on a price. Use the invoice generator when you need a document with parties, invoice number, and line items.",
      },
      {
        q: "Does the khata or bill get stored on a server?",
        a: "The tools are built to run in your browser so a shop can work without an account. Download or copy anything you need to keep. Do not type UPI PINs or card numbers into the form.",
      },
    ],
  },

  dailyverse: {
    intro:
      "DailyVerse is the morning board for India: a calculated panchang with tithi, nakshatra, and Rahu Kaal for a city you pick, plus sunrise, sunset, a holiday hint, and links to gold, fuel, and weather. It is a planning aid in Asia/Kolkata. It is not a temple panchang certificate or a government gazette.",
    sections: [
      {
        heading: "How to read today’s panchang and Rahu Kaal",
        paragraphs: [
          "Choose the city and the date. The card shows tithi, paksha, nakshatra, Rahu Kaal, and sunrise and sunset for that location. Rahu Kaal here is computed from the day’s sunrise and sunset split into eight parts, with the part depending on the weekday. Cities farther apart will not share the same clock times.",
          "Change the city before you treat a muhurat as local. The page does not book a pandit or guarantee a shubh time for a wedding. For a rite that needs a family priest’s panchang, use their printed or official source.",
        ],
      },
      {
        heading: "Holidays, namaz, gold, and fuel",
        paragraphs: [
          "Bank and market holiday lines are reminders. State holidays and sudden closures are not all in one national list. Confirm a bank holiday on your bank or on the RBI holiday list for that year. Namaz times follow a calculation for the city; your local masjid timetable can differ by a few minutes.",
          "Gold, silver, and fuel rates shown from linked tools are market references, not a quote you can buy at. Open GoldVerse or the fuel tool for the city-wise page.",
        ],
        bullets: [
          "Tithi and Rahu Kaal: stay on this dashboard and set the city",
          "Full holiday list: Indian holidays calendar",
          "Bullion: GoldVerse",
          "Petrol and diesel: fuel price tool",
          "Air quality and sun times in more detail: sunrise, sunset, and AQI tool",
        ],
      },
      {
        heading: "What the calculation does not claim",
        paragraphs: [
          "Hindu calendars differ by tradition, amanta or purnimanta month systems, and local sunrise. A tithi can change during the day. If DailyVerse and a trusted local panchang disagree near a boundary, follow the source your temple or family uses. Festival names on a given date are not legal holidays unless a government notification says so.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The city you select is used to compute the card in the browser. You do not need an account. Location is not a background GPS track.",
        ],
      },
    ],
    examples: [
      {
        title: "Rahu Kaal before a registration slot",
        body: "Set the city where the appointment is, not your hometown, and read Rahu Kaal for that weekday. The window moves with sunrise. If you are avoiding the period for personal reasons, re-check on the morning of the appointment.",
      },
      {
        title: "Is the bank open today?",
        body: "Look at the holiday line, then confirm on the Indian holidays tool or your bank’s notice. A national holiday and a state holiday are not the same, and a second or fourth Saturday rule is not a panchang result.",
      },
    ],
    relatedLinks: [
      { href: "/tools/indian-holidays", label: "Indian holidays calendar" },
      { href: "/tools/india/sunrise-sunset-aqi", label: "Sunrise, sunset and AQI" },
      { href: "/goldverse", label: "GoldVerse rates and calculators" },
      { href: "/tools/fuel-price", label: "Fuel price today" },
      { href: "/tools/age-calculator", label: "Age calculator" },
    ],
    faqs: [
      {
        q: "आज का पंचांग और राहु काल कैसे देखें?",
        a: "DailyVerse पर शहर और तारीख चुनें। तिथि, नक्षत्र, सूर्योदय और राहु काल उसी शहर के हिसाब से गणना होती है। यह मंदिर का प्रमाणित पंचांग नहीं है।",
      },
      {
        q: "What is Rahu Kaal on this page?",
        a: "It is the weekday segment of daylight between the calculated sunrise and sunset, about one-eighth of that span. The clock times change by city and date. They are not published by a government department.",
      },
      {
        q: "Is DailyVerse an official Hindu calendar?",
        a: "No. It is a calculated dashboard. Traditions differ on month systems and on the exact moment a tithi changes. Use your temple or family panchang when the ritual requires it.",
      },
      {
        q: "आज बैंक की छुट्टी है क्या?",
        a: "कार्ड पर छुट्टी का संकेत देखें, फिर भारतीय अवकाश कैलेंडर या अपने बैंक की सूचना से पक्का करें। राज्य की छुट्टी राष्ट्रीय सूची में नहीं भी हो सकती।",
      },
      {
        q: "Why is sunrise different from the time in my newspaper?",
        a: "Sunrise depends on coordinates and the formula. A neighbouring city or a different data source can differ by a minute or two. Set the closest city in the list.",
      },
      {
        q: "Where do I see gold rate and petrol price?",
        a: "Open GoldVerse for bullion tools and the fuel price tool for petrol and diesel references. Those pages are market information, not a shop’s selling rate.",
      },
    ],
  },

  yojanaverse: {
    intro:
      "YojanaVerse helps you look up major Indian government schemes for farmers, women, students, senior citizens, housing, health, and small businesses, with a document checklist and the official portal link. Eligibility on this page is a reading aid. The department that runs the scheme decides who is accepted.",
    sections: [
      {
        heading: "How to check a scheme",
        paragraphs: [
          "Filter by who the scheme is for, open the card, and read the benefit, the eligibility notes, and the documents. Then use the official website button. Application forms, Aadhaar seeding, and status checks happen only on that government site or at the notified office.",
          "ContentVerse does not submit PM-Kisan, Ayushman Bharat, PM Awas, scholarships, or any other scheme on your behalf, and it does not charge a fee to “guarantee” approval.",
        ],
      },
      {
        heading: "Documents to prepare before you leave the page",
        paragraphs: [
          "Most central schemes ask for identity, a bank account in your name, and sometimes land, income, caste, or residence proof. The checklist is a starting list from the scheme summary, not the annexure of the latest guideline. Download the current guideline from the ministry site before you collect certificates.",
          "If a portal wants a photo or a masked Aadhaar image, prepare those in DocumentVerse on your device. Do not upload identity images into a random form that is not the official domain.",
        ],
        bullets: [
          "Farmer income support: confirm land and bank rules on the PM-Kisan portal",
          "Health cover: confirm family eligibility on the Ayushman / NHA site",
          "Housing: confirm the state nodal site for PM Awas",
          "Jobs and exams: ExamVerse and the govt jobs list, not this finder",
        ],
      },
      {
        heading: "Why eligibility here can be wrong for you",
        paragraphs: [
          "States add their own schemes and change income caps, age, and exclusions. A card that matched last year can be outdated after a new guideline. If the summary and the official FAQ disagree, follow the official FAQ. YojanaVerse does not access your Aadhaar, land records, or income-tax data.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The finder does not ask you to enter Aadhaar, account numbers, or OTPs. Saving a scheme, if you use that control, stays in this browser. Never pay an intermediary who copied this list and promised a faster sanction.",
        ],
      },
    ],
    examples: [
      {
        title: "A farmer checking income support",
        body: "Open the farmer schemes, read the land and exclusion notes, and follow the link to the official PM-Kisan site to see beneficiary status. A match on YojanaVerse only means the scheme might apply. The portal’s record decides the instalment.",
      },
      {
        title: "A student collecting documents",
        body: "Read the scholarship or education card, list the certificates it names, and prepare a passport-style photo in DocumentVerse only if the official form asks for one. Apply on the National Scholarship Portal or the state site named in the notice.",
      },
    ],
    relatedLinks: [
      { href: "/guides/schemes", label: "India scheme explainers" },
      { href: "/documentverse", label: "DocumentVerse — photo and Aadhaar mask" },
      { href: "/tools/docverse/aadhaar-masking", label: "Aadhaar masking" },
      { href: "/examverse", label: "ExamVerse" },
      { href: "/jobs/govt", label: "Government recruitment notices" },
      { href: "/tools/age-calculator", label: "Age calculator" },
    ],
    faqs: [
      {
        q: "सरकारी योजना की पात्रता कैसे जांचें?",
        a: "YojanaVerse में प्रोफाइल चुनें, शर्तें और दस्तावेज़ पढ़ें, फिर आधिकारिक पोर्टल खोलें। इस पेज पर पात्र दिखना मंजूरी नहीं है। असली आवेदन सरकार की साइट पर होता है।",
      },
      {
        q: "How do I find schemes for farmers, women, or students?",
        a: "Use the filters on this finder and open the matching cards. Each card should send you to the department’s site. State schemes may be missing or summarised, so search the state portal as well.",
      },
      {
        q: "Does YojanaVerse apply for the scheme?",
        a: "No. It does not submit forms, store your Aadhaar, or take a service charge. Anyone asking for money to register you through ContentVerse is not acting for this site.",
      },
      {
        q: "PM किसान या आयुष्मान का आधिकारिक लिंक कहाँ है?",
        a: "योजना कार्ड पर दिए आधिकारिक लिंक का उपयोग करें। स्थिति और लाभार्थी सूची वहीं देखें। कार्ड की तारीख पुरानी हो तो मंत्रालय की ताज़ा गाइडलाइन मानें।",
      },
      {
        q: "Which documents should I keep ready?",
        a: "Typically identity, a bank account, and the extra proof named in that scheme: land, income, caste, disability, or residence. The checklist here is not a legal annexure. Download the current form before you spend money on certificates.",
      },
      {
        q: "What if the official site says I am not eligible?",
        a: "Follow the official site. YojanaVerse cannot see your land, ration, or income record. For a grievance, use the helpline printed on the government portal, not a comment form on this page.",
      },
    ],
    ymylKind: "schemes",
  },

  cyberverse: {
    intro:
      "CyberVerse is a local safety desk: password strength, a generator, a suspicious-link checklist, scam SMS and fake job patterns, QR and email-header notes, and the Indian 1930 cybercrime helpline. It helps you pause before you pay or click. It does not trace a criminal, freeze a bank account, or remove malware from your phone.",
    sections: [
      {
        heading: "How to use the checks",
        paragraphs: [
          "For a password, type it in the strength box or generate a new one and store it in a password manager. The checker scores length and variety on this device. It does not compare your password with a breach database.",
          "For a link or SMS, read the domain, the urgency, and whether it asks for a PIN, OTP, or remote-access app. UPI collect requests and “job registration fees” are common themes. A pattern match is a warning, not a police finding.",
        ],
      },
      {
        heading: "When to use a different tool",
        paragraphs: [
          "Mask an Aadhaar image in DocumentVerse before you share a photo of the card. Strip photo GPS with the EXIF tool before you post a picture. CyberVerse does not edit those files. A UPI QR you create for your shop belongs in BusinessVerse; a QR you received from a stranger should be read here before you pay.",
        ],
        bullets: [
          "Password you are about to reuse: strength check, then a manager",
          "Link in SMS or email: URL and scam notes",
          "Unexpected UPI collect or QR: do not approve; call your bank if money moved",
          "Money already debited: 1930 and cybercrime.gov.in, as soon as you can",
        ],
      },
      {
        heading: "What to do after a suspected fraud",
        paragraphs: [
          "If money has left your account, call 1930 and file on the National Cyber Crime Reporting Portal. Also tell your bank. CyberVerse cannot place that call or guarantee a refund. Keep the SMS, UPI reference, and screenshot. Do not install an app a caller sends you in order to “reverse” the payment.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The password field is meant to stay in the browser and not be sent to ContentVerse. Even so, prefer the generator over typing a real password on a shared computer. Do not paste full card numbers, OTPs, or net-banking passwords into the scam box.",
        ],
      },
    ],
    examples: [
      {
        title: "A “KYC expired” SMS",
        body: "Check the link host. Banks do not need your PIN or an APK to update KYC. If you did not open it, you can ignore it. If you entered a PIN, call your bank and 1930 rather than the number in the SMS.",
      },
      {
        title: "A job offer that asks for a fee",
        body: "Compare the domain with the company’s real careers page. Recruitment notices on the govt jobs hub point at official apply links. A Telegram “HR” asking for a refundable deposit is a fee scam pattern, not a ContentVerse listing.",
      },
    ],
    relatedLinks: [
      { href: "/tools/docverse/aadhaar-masking", label: "Aadhaar masking" },
      { href: "/tools/docverse/image-exif-metadata", label: "Remove photo EXIF and GPS" },
      { href: "/tools/business/upi-qr-generator", label: "Create your own UPI QR" },
      { href: "/jobs/govt", label: "Government job notices" },
      { href: "/documentverse", label: "DocumentVerse" },
    ],
    faqs: [
      {
        q: "How do I check a suspicious link?",
        a: "Paste or read the URL in the analyzer and look for a misspelt domain, a link shortener, or a page asking for OTP, PAN, or a payment. The result is a local hint. It is not a CERT-In clearance.",
      },
      {
        q: "फर्जी SMS या जॉब ऑफर कैसे पहचानें?",
        a: "जल्दी से पैसे, OTP, ऐप इंस्टॉल या रजिस्ट्रेशन फीस माँगे तो रुकें। जॉब के लिए आधिकारिक नोटिस देखें। साइबरवर्स शिकायत दर्ज नहीं करता। पैसे कट चुके हों तो 1930 पर कॉल करें।",
      },
      {
        q: "Does the password checker upload my password?",
        a: "It is built to score the password in your browser and not transmit it to ContentVerse. On a shared PC, use the generator and avoid typing a password you already use.",
      },
      {
        q: "UPI फ्रॉड हो जाए तो क्या करें?",
        a: "तुरंत नेशनल साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें और cybercrime.gov.in पर शिकायत करें। बैंक को भी बताएं। इस पेज से खाता फ्रीज नहीं होता।",
      },
      {
        q: "How is this different from Aadhaar masking?",
        a: "CyberVerse reviews passwords, links, and scam patterns. Aadhaar masking hides digits on a photo and lives in DocumentVerse. Use both when you are about to share an ID image and also received a strange link.",
      },
      {
        q: "Can CyberVerse remove a virus or recover money?",
        a: "No. It does not scan your phone for malware and it does not refund payments. Use your phone maker’s security tools and the 1930 process for financial fraud.",
      },
    ],
  },

  travelverse: {
    intro:
      "TravelVerse estimates Indian road-trip fuel or EV cost, splits a trip expense, and points you at railway station codes, coach layouts, metro fare bands, and RTO tools. Live PNR, seat availability, and toll plazas are not invented here. Those stay on the official rail and transport sites.",
    sections: [
      {
        heading: "How to estimate a road trip",
        paragraphs: [
          "Enter distance, mileage, and the fuel price you are actually paying. The fuel tool can show a city reference, but pump prices move and differ by state tax. An EV estimate needs your efficiency and a per-unit rate you type. Tolls are extra unless you add them; this hub does not keep a live toll database.",
          "The expense splitter divides a total you enter. It does not connect to UPI.",
        ],
      },
      {
        heading: "Trains, metro, and RTO",
        paragraphs: [
          "Station-code search and coach diagrams are references so you can read a ticket. For PNR status or a running train, use the official enquiry or the PNR helper, which sends you to the railway’s own flow rather than fabricating a status.",
          "Metro fare is an estimate from distance bands for the network you select. The operator’s app or station chart is the fare you will be charged. RTO codes identify a registering authority; they do not show challans. Open the official Parivahan or state challan portal for fines.",
        ],
        bullets: [
          "Petrol or diesel spend: road-trip tab, with today’s pump price",
          "Station spelling: railway tab, then IRCTC or NTES for tickets and running status",
          "City metro budget: metro tab, then the metro’s own fare card",
          "Registration code: RTO finder",
        ],
      },
      {
        heading: "Figures that go stale",
        paragraphs: [
          "Fuel taxes, metro slabs, and coach layouts change. A fare that was right when this page was written can be wrong after a revision. Treat every rupee figure as a plan, and pay the price on the meter, app, or ticket window.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Trip distances and party expenses you type are for the calculator on this page. You do not need to enter a PNR, a vehicle registration number, or a payment ID to get a fuel estimate.",
        ],
      },
    ],
    examples: [
      {
        title: "Delhi to Jaipur by car",
        body: "Put the kilometres you will drive, your vehicle’s km per litre, and the petrol price from the pump or the fuel tool. Add a toll allowance you looked up on the highway operator’s site. The total is a budget, not a FASTag debit.",
      },
      {
        title: "Reading a reservation chart",
        body: "Look up the station code and the coach layout so S4 or B2 means a berth position. Then check the actual PNR only on the official rail enquiry. TravelVerse will not display a berth it does not have.",
      },
    ],
    relatedLinks: [
      { href: "/tools/fuel-price", label: "Fuel price today" },
      { href: "/tools/pnr-status", label: "PNR status and official rail links" },
      { href: "/tools/rto-finder", label: "RTO code finder" },
      { href: "/tools/india/mileage-travel-expense", label: "Mileage and travel expense" },
      { href: "/tools/india/sunrise-sunset-aqi", label: "Weather, sunrise and AQI" },
      { href: "/dailyverse", label: "DailyVerse — panchang and holidays" },
    ],
    faqs: [
      {
        q: "रोड ट्रिप का पेट्रोल खर्च कैसे निकालें?",
        a: "दूरी, माइलेज और आज का पेट्रोल या डीजल भाव भरें। टोल अलग जोड़ें। नतीजा अनुमान है, पंप की रसीद नहीं।",
      },
      {
        q: "How do I find a railway station code?",
        a: "Use the railway tab’s station list as a spelling aid, then book or check the train on IRCTC or NTES. The code list is not a reservation system.",
      },
      {
        q: "Is the metro fare the official fare?",
        a: "No. It is a distance-based estimate for the network you picked. Buy the ticket or token at the official fare, which can change when the metro revises slabs.",
      },
      {
        q: "RTO कोड कहाँ देखें?",
        a: "RTO फाइंडर में राज्य और कोड देखें। चालान या वाहन की असली स्थिति के लिए परिवहन विभाग का आधिकारिक पोर्टल खोलें।",
      },
      {
        q: "Can I see live PNR or seat availability here?",
        a: "No. TravelVerse does not invent PNR status, waitlist figures, or live running location. Use the official enquiry links.",
      },
      {
        q: "How do I compare petrol, diesel, and EV?",
        a: "Run the road-trip estimate three times with each fuel’s price or unit rate and your vehicle’s efficiency. The cheaper option depends on those inputs and on tolls, not on a fixed national ranking.",
      },
    ],
  },

  gameverse: {
    intro:
      "GameVerse is a free, in-browser set of daily India quizzes, cricket and film questions, English and Hindi word puzzles, Sudoku, 2048, a maths drill, and a memory match. Scores stay on this device for your own streak. There is no entry fee, no cash prize, and no betting.",
    sections: [
      {
        heading: "How to play",
        paragraphs: [
          "Open a tab, play the day’s board, and use the share text if you want to send a score on WhatsApp. The GK set is a short quiz, not a current-affairs magazine and not an SSC answer key. Word puzzles accept a dictionary-style guess; they are not the official spelling list of any exam.",
          "Sudoku and 2048 are logic puzzles. The maths tab is arithmetic practice. None of these change a school mark.",
        ],
      },
      {
        heading: "When to use ExamVerse instead",
        paragraphs: [
          "If you need words per minute, negative marking, or an age cut-off, switch to ExamVerse. GameVerse quizzes can be a warm-up. They are not a mock with the commission’s syllabus, and a high quiz score does not predict a tier list.",
        ],
        bullets: [
          "Daily GK, cricket, films, word games: stay here",
          "Typing speed for a job: ExamVerse typing test",
          "Hindi letters and Kruti Dev: LanguageVerse",
          "Photo size for the form: DocumentVerse",
        ],
      },
      {
        heading: "Fair play and limits",
        paragraphs: [
          "Puzzles can repeat on a schedule so a daily streak is possible. They are not audited contest papers. Do not send money to anyone who claims a GameVerse reward. ContentVerse does not run a lottery on this page.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Play does not require a login. Streaks stored in the browser can disappear if you clear site data. Do not type passwords or personal IDs into a puzzle answer.",
        ],
      },
    ],
    examples: [
      {
        title: "A five-minute GK break",
        body: "Open the trivia tab, answer the day’s India questions, and share the score text if you want. For a topic you got wrong, read a proper source. The quiz will not cite a gazette.",
      },
      {
        title: "Hindi word puzzle versus typing practice",
        body: "Use the Hindi word tab to play with spellings. If a notification asks for a typing test in Hindi, move to ExamVerse and practise on a keyboard. The puzzle does not report net words per minute.",
      },
    ],
    relatedLinks: [
      { href: "/examverse", label: "ExamVerse — typing test and scores" },
      { href: "/languageverse", label: "LanguageVerse — Hindi typing" },
      { href: "/dailyverse", label: "DailyVerse" },
      { href: "/jobs/tools/typing-speed-test", label: "Typing speed test" },
    ],
    faqs: [
      {
        q: "मुफ़्त दैनिक भारत क्विज़ कहाँ खेलें?",
        a: "GameVerse के ट्रिविया टैब में दिन का छोटा भारत क्विज़ खेलें। यह SSC की आधिकारिक उत्तर कुंजी नहीं है और इसमें इनाम की राशि नहीं है।",
      },
      {
        q: "Is there a Hindi word game?",
        a: "Yes. Use the Hindi word puzzle tab. For typed Hindi documents or Kruti Dev, use LanguageVerse. For a timed typing test, use ExamVerse.",
      },
      {
        q: "Are these games gambling?",
        a: "No. There is no stake, no cash-out, and no real-money bet. Ignore anyone who asks you to pay to unlock a GameVerse prize.",
      },
      {
        q: "Do I need an account for the streak?",
        a: "No. The streak is stored in this browser. Clearing site data resets it. Sharing a score is optional and uses the text you copy.",
      },
      {
        q: "Can I practise for an exam here?",
        a: "Only as light revision. Negative marking, official mocks, and age rules are on ExamVerse and the recruitment notice. A puzzle score is not a normalised exam mark.",
      },
      {
        q: "Which puzzle should I open for cricket or films?",
        a: "Use the trivia tabs that name cricket or films. Sudoku, 2048, and the memory match are skill puzzles and do not ask current-affairs questions.",
      },
    ],
  },
};
