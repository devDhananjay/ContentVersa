export type TextverseSeoBoost = {
  faqs: Array<{ q: string; a: string }>;
};

export const TEXTVERSE_SEO: Partial<Record<string, TextverseSeoBoost>> = {
  "kruti-dev-unicode": {
    faqs: [
      {
        q: "How do I convert Kruti Dev to Unicode?",
        a: "Paste Kruti Dev 010 text, choose Kruti Dev to Unicode, and copy the Mangal-style Unicode output. Conversion runs in this browser and the text is not uploaded.",
      },
      {
        q: "कृति देव को यूनिकोड कैसे बदलें?",
        a: "कृति देव में लिखा टेक्स्ट पेस्ट करें और यूनिकोड चुनें। आउटपुट कॉपी करके आधुनिक वर्ड या गूगल डॉक में चिपकाएं। फॉन्ट मंगल या कोई यूनिकोड हिंदी फॉन्ट लगाएं।",
      },
      {
        q: "Why does converted Hindi look like boxes or the wrong letters?",
        a: "The source must actually be Kruti Dev 010 encoding, not already-Unicode text typed in a Kruti-looking font. If letters are still wrong, try the opposite direction or check for a different legacy font such as Chanakya.",
      },
      {
        q: "Can I convert Unicode back to Kruti Dev?",
        a: "Yes. Switch direction to Unicode to Kruti Dev when a legacy office system still expects Kruti Dev. Proofread matras and conjuncts before you replace an official document.",
      },
    ],
  },
  "letter-application-maker": {
    faqs: [
      {
        q: "How do I write a leave application in English or Hindi?",
        a: "Pick a leave, formal letter, or Hindi आवेदन template, fill the recipient, dates, and reason, then copy or download the TXT. Edit names and dates before you submit it.",
      },
      {
        q: "हिंदी में आवेदन पत्र कैसे लिखें?",
        a: "हिंदी आवेदन टेम्पलेट चुनें, प्रेषक, प्राप्तकर्ता, तारीख और कारण भरें, फिर टेक्स्ट कॉपी करें। स्कूल, ऑफिस या बैंक के अपने फॉर्मेट के हिसाब से विषय बदल लें।",
      },
      {
        q: "Is the letter saved on a server?",
        a: "No. The draft is built in your browser. Nothing is filed with an employer or school until you send it yourself.",
      },
      {
        q: "Can I use this for a bank or office letter?",
        a: "Yes as a starting draft for a formal letter. It is not a legal notice. Add your address, reference number, and any annexure the office asked for.",
      },
    ],
  },
  "hindi-voice-typing": {
    faqs: [
      {
        q: "How does Hindi voice typing work?",
        a: "Choose Hindi or another language, start dictation and allow the microphone. Edit, copy or download the transcript. Language availability depends on the browser’s speech engine.",
      },
      {
        q: "हिंदी वॉइस टाइपिंग कैसे करें?",
        a: "माइक की अनुमति दें और हिंदी बोलें। टेक्स्ट स्क्रीन पर आएगा। उसे कॉपी करके डॉक्यूमेंट में चिपकाएं। शांत जगह और साफ उच्चारण से गलती कम होती है।",
      },
      {
        q: "Can I listen to Hindi text?",
        a: "Paste text and use the browser text-to-speech control. Voice quality depends on the Hindi voice installed on your device.",
      },
      {
        q: "Is my voice uploaded to ContentVerse?",
        a: "ContentVerse does not store the recording. Speech recognition is performed by the browser or its speech service, so only start the mic when you are ready.",
      },
    ],
  },
};
