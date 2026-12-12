import type { ToolGuide } from "./tool-guide-types";

/**
 * Extra on-page copy for TextVerse tools.
 * FAQs for Kruti Dev, letters, and voice typing stay in TEXTVERSE_SEO
 * so the tool page does not render two FAQ blocks.
 */
export const TEXTVERSE_DEPTH: Partial<Record<string, ToolGuide>> = {
  "kruti-dev-unicode": {
    intro:
      "Use this converter when a Hindi file only looks right in Kruti Dev 010 and you need Unicode (Mangal, Nirmala UI, or a government portal). Paste the legacy text, pick the direction, and proofread matras before you replace an office circular. The mapping runs in this browser.",
    sections: [
      {
        heading: "Kruti Dev to Unicode",
        paragraphs: [
          "Copy the text from the old Word file while Kruti Dev is still applied, or paste the raw legacy characters if that is all you have. Choose Kruti Dev to Unicode. The output is Devanagari code points, not a font file you install.",
          "Set the destination document to a Unicode Hindi font such as Mangal or Nirmala UI. If you leave the paragraph style on Kruti Dev, correct Unicode will look wrong again.",
        ],
      },
      {
        heading: "Unicode back to Kruti Dev",
        paragraphs: [
          "Switch direction only when a legacy system still rejects Devanagari. Paste Unicode, convert, and open the result with Kruti Dev 010 applied. Modern portals usually want the Unicode side, not this reverse step.",
          "Half-forms, nukta, and rare symbols are the lines to read twice. A character map does not fix spelling or translate English.",
        ],
      },
      {
        heading: "What this page does not convert",
        paragraphs: [
          "Chanakya, Shusha, and other non-Unicode fonts are different encodings. If the letters are still nonsense after both directions, the source is probably not Kruti Dev 010. English-to-Hindi typing and voice dictation live on BhashaVerse, not in this map.",
        ],
      },
    ],
    examples: [
      {
        title: "An old office circular",
        body: "Paste the Kruti Dev body, convert to Unicode, and check every line in Mangal. Fix any broken conjunct by hand, then save a .docx so colleagues do not need the legacy font installed.",
      },
      {
        title: "A portal that rejects the paste",
        body: "If the form shows Latin-looking junk, you pasted Kruti Dev into a Unicode box. Convert to Unicode first, then paste. If the form’s own instructions name Kruti Dev, use the reverse direction instead.",
      },
    ],
    relatedLinks: [
      { href: "/bhashaverse", label: "BhashaVerse hub" },
      { href: "/tools/text/letter-application-maker", label: "आवेदन पत्र maker" },
      { href: "/tools/text/hindi-voice-typing", label: "Hindi voice typing" },
      { href: "/tools/english-hindi-translator", label: "English to Hindi typing" },
      { href: "/examverse", label: "ExamVerse typing test" },
    ],
  },

  "letter-application-maker": {
    intro:
      "This maker fills a leave application, a short formal letter, or a Hindi आवेदन पत्र from the recipient, dates, and reason you type. Copy or download the TXT and edit the subject line before you print it. It does not know your office letterhead, employee code, or the school’s mandatory format.",
    sections: [
      {
        heading: "Leave and formal letters",
        paragraphs: [
          "Pick the English leave or formal-letter template. Enter who the letter is to, the dates, and a plain reason. Read the draft for tense and names. A two-day sick leave and a bank letter should not share the same subject line.",
          "Download TXT when you want a file, or copy into Word or Google Docs and apply your letterhead. Add a reference number if the office asked for one.",
        ],
      },
      {
        heading: "Hindi आवेदन पत्र",
        paragraphs: [
          "Choose the Hindi template when the recipient expects Devanagari. Fill the same fields, then check matras. If your source notes are still in Kruti Dev, convert them on the Unicode tool before you paste a reason into this form.",
          "School, college, and department drafts differ. Change the salutation and the closing if the printed format on the notice board does not match the template.",
        ],
      },
      {
        heading: "What to add yourself",
        paragraphs: [
          "The draft is a starting letter, not a legal notice and not a medical certificate. Attach whatever the employer or school asked for. Nothing is sent to an office until you submit it.",
        ],
      },
    ],
    examples: [
      {
        title: "Two-day leave",
        body: "Select the leave template, name the manager, enter both dates, and state the reason in one sentence. Copy the result into your email and add your employee code under the signature.",
      },
      {
        title: "छुट्टी का पत्र",
        body: "Use the Hindi application template, fill प्राप्तकर्ता and the dates, and proofread in a Unicode font. If the school wants a specific subject line, replace the template subject before you print.",
      },
    ],
    relatedLinks: [
      { href: "/bhashaverse", label: "BhashaVerse hub" },
      { href: "/tools/text/kruti-dev-unicode", label: "Kruti Dev to Unicode" },
      { href: "/tools/text/hindi-voice-typing", label: "Dictate the reason" },
      { href: "/tools/text/text-cleanup", label: "Clean up pasted text" },
      { href: "/tools/english-hindi-translator", label: "English to Hindi" },
    ],
  },

  "hindi-voice-typing": {
    intro:
      "Dictate Hindi or English when you would rather speak than type, then listen to a paste with the browser’s text-to-speech. Start the microphone only after you are ready to allow it. Chrome and Edge handle this more reliably than other browsers. Recognition is the browser’s speech engine, not a ContentVerse upload.",
    sections: [
      {
        heading: "Voice typing",
        paragraphs: [
          "Click start, allow the mic, and speak in short sentences. Pause so the transcript can catch up. Copy the text into your document while it is still on screen. A noisy room and a far mic produce more wrong words.",
          "Switch the language to match what you are speaking. Hindi dictation is not a Kruti Dev font and it is not an SSC typing-speed test. Speed practice stays on ExamVerse.",
        ],
      },
      {
        heading: "Listen to text",
        paragraphs: [
          "Paste a paragraph and use the speech control to hear it. Voice quality depends on the Hindi or English voice installed on this device. Playback is a way to proofread, not a studio recording.",
        ],
      },
      {
        heading: "What not to dictate",
        paragraphs: [
          "Do not speak Aadhaar numbers, passwords, OTPs, or card details. ContentVerse does not store a recording. The browser or its speech service still processes audio when you leave the mic on, so stop listening when you are done.",
        ],
      },
    ],
    examples: [
      {
        title: "Hindi notes",
        body: "Start voice typing, speak one paragraph, and correct names by keyboard before you copy. If a word keeps failing, type that word in Unicode or pick it from the English-to-Hindi translator.",
      },
      {
        title: "Proof a leave draft",
        body: "Paste the letter from the application maker and play it back. Listening catches a wrong date more easily than scanning a block of text. Edit the draft after you stop the mic.",
      },
    ],
    relatedLinks: [
      { href: "/bhashaverse", label: "BhashaVerse hub" },
      { href: "/tools/text/kruti-dev-unicode", label: "Kruti Dev to Unicode" },
      { href: "/tools/text/letter-application-maker", label: "Letter and आवेदन maker" },
      { href: "/tools/english-hindi-translator", label: "English to Hindi" },
      { href: "/examverse", label: "ExamVerse" },
    ],
  },

  "password-generator": {
    intro:
      "Generate a password on this device with the browser’s cryptographic random source. You choose the length and which character groups the site allows. Copy the result into a password manager. The page does not store the password and it does not check whether a site will accept it.",
    sections: [
      {
        heading: "Length and character groups",
        paragraphs: [
          "Turn on the groups the signup form allows: lowercase, uppercase, digits, and symbols. The generator includes at least one character from every group you left on, so the length must be at least the number of groups.",
          "Prefer a longer password when the site bans symbols. A short letters-and-digits password is easier to guess than a long one. If the site publishes a maximum length, stay inside it.",
        ],
      },
      {
        heading: "After you copy it",
        paragraphs: [
          "Paste into the password manager, then into the site’s password and confirm fields. Do not reuse the same password on another account. This tool does not change an existing password for you.",
          "If the site rejects the result, read its rules. Some forms disallow spaces or a specific symbol. Turn that group off and generate again rather than editing the random string by hand.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "Generation stays in the browser. Clear the field when you are on a shared computer, and do not send the password in chat or email. A password manager is the place to keep it.",
        ],
      },
    ],
    examples: [
      {
        title: "A site that allows symbols",
        body: "Leave all four groups on and use a long length. Copy once into the manager. If the confirm box and the first box do not match, generate again instead of retyping from memory.",
      },
      {
        title: "Letters and digits only",
        body: "Turn symbols off to match the form, then increase the length so the smaller alphabet is not paired with a short password. Check the site’s maximum before you submit.",
      },
    ],
    relatedLinks: [
      { href: "/bhashaverse", label: "BhashaVerse hub" },
      { href: "/tools/text/character-limits", label: "Character counter" },
      { href: "/tools/text/text-cleanup", label: "Text cleanup" },
      { href: "/tools/text", label: "TextVerse tools" },
    ],
    faqs: [
      {
        q: "Where is the password generated?",
        a: "In your browser, using the cryptographic random number generator. ContentVerse does not receive or store the password.",
      },
      {
        q: "Why does the site reject the password?",
        a: "The form may ban a symbol, require a shorter maximum, or disallow a character group. Match those rules and generate a new password. Do not reuse one you already saved for another account.",
      },
      {
        q: "Should I edit a character so I can remember it?",
        a: "No. Store the generated password in a password manager. Hand-editing makes it less random and easier to mistype later.",
      },
    ],
  },

  "character-limits": {
    intro:
      "Count characters while you draft a YouTube title, a social post, or an SEO title and description. YouTube documents a 100-character video title limit. Social and search snippets depend on the platform, so type the limit from that platform’s own help page. A character count does not decide how much Google will show in a result.",
    sections: [
      {
        heading: "YouTube titles",
        paragraphs: [
          "Paste the title and read the count against the 100-character video title limit YouTube publishes. A title under that cap can still be cut off in some layouts. The counter does not score keywords.",
          "The linked YouTube help page is the source for the title rule. If YouTube changes the number, follow that page rather than an old screenshot.",
        ],
      },
      {
        heading: "Social posts and custom targets",
        paragraphs: [
          "Enter the limit for the network you are posting to. The remainder is the target minus the characters you have typed. Emoji and some Indic characters can count as more than one unit on the destination site even when this page counts them as one or two code units.",
          "Check the live composer on that network before you publish. This tool cannot see Instagram, X, or LinkedIn’s current truncation.",
        ],
      },
      {
        heading: "SEO titles and descriptions",
        paragraphs: [
          "Meta title and description lengths are writing targets, not a guarantee of the snippet. Search results rewrite and truncate. Use the counter to stay near the length you chose, then preview the page title in your own template.",
        ],
      },
    ],
    examples: [
      {
        title: "A 100-character YouTube title",
        body: "Paste the title, confirm it is within the documented 100 characters, and trim a repeated keyword if the count is over. Watch the video’s own title field for the final acceptance.",
      },
      {
        title: "A meta description draft",
        body: "Set a custom target for the length you want, write the sentence, and stop when the remainder hits zero. The search result may still show a different sentence from the page.",
      },
    ],
    relatedLinks: [
      { href: "/bhashaverse", label: "BhashaVerse hub" },
      { href: "/tools/text/text-cleanup", label: "Clean spacing before you count" },
      { href: "/tools/seo/meta-serp-preview", label: "SERP and OG preview" },
      { href: "/tools/docverse/word-counter", label: "Word and character counter" },
      { href: "/tools/text", label: "TextVerse tools" },
    ],
    faqs: [
      {
        q: "What is the YouTube title character limit?",
        a: "YouTube’s help page documents a 100-character limit for video titles. Confirm that page if the product changes. This counter measures the text you paste. It does not upload the video.",
      },
      {
        q: "Does a short meta description improve ranking?",
        a: "No. The counter only tells you the length. Search engines choose what to show, and a shorter description is not a ranking trick.",
      },
      {
        q: "Why might the social app show a different count?",
        a: "Some apps count emoji, URLs, or Indic text differently from a JavaScript string length. Treat this page as a draft check and confirm in the app’s composer.",
      },
    ],
  },

  "text-cleanup": {
    intro:
      "Clean one block of text at a time: change case, drop duplicate or empty lines, fix spacing, sort, reverse, find and replace, or make a URL slug. Each operation uses the current box as input. Review the output before you run a second operation on it.",
    sections: [
      {
        heading: "Case, lines, and spacing",
        paragraphs: [
          "Uppercase, lowercase, title case, and sentence case rewrite letters. They do not translate Hindi. Duplicate-line removal keeps the first copy and the original order of what remains. Empty-line removal does not change lines that contain only a space unless you trim spacing first.",
          "Find and replace matches literal, case-sensitive text. It is not a regular expression. Sort uses the browser’s language rules, so Hindi and English lines can interleave differently than a spreadsheet.",
        ],
      },
      {
        heading: "Slugs",
        paragraphs: [
          "The slug step is for a URL fragment: lowercase, spaces to hyphens, and punctuation stripped. Run it on a title, not on a whole article. Devanagari may be removed or left depending on the slug rules in the tool, so read the result before you publish a Hindi URL.",
        ],
      },
      {
        heading: "Order of operations",
        paragraphs: [
          "Trim and remove empty lines before you sort, or blank lines become part of the sort. Replace text before you change case if the search string is case-sensitive. Nothing is uploaded.",
        ],
      },
    ],
    examples: [
      {
        title: "A list with repeated names",
        body: "Paste one name per line, remove duplicates, then sort if you need alphabetical order. The first spelling of a repeated name is the one that stays, so fix typos before you remove duplicates.",
      },
      {
        title: "A title into a slug",
        body: "Paste the headline only, run the slug operation, and copy the hyphenated result into your CMS. Do not slug the full paragraph.",
      },
    ],
    relatedLinks: [
      { href: "/bhashaverse", label: "BhashaVerse hub" },
      { href: "/tools/text/text-compare", label: "Compare two versions" },
      { href: "/tools/text/character-limits", label: "Character counter" },
      { href: "/tools/text/html-converter", label: "Text to HTML" },
      { href: "/tools/text/kruti-dev-unicode", label: "Kruti Dev to Unicode" },
    ],
    faqs: [
      {
        q: "Does find and replace support wildcards?",
        a: "No. It matches the exact characters you type, including case. Replace a second spelling in a separate pass.",
      },
      {
        q: "Will duplicate removal sort the list?",
        a: "No. It keeps the first occurrence and the original order. Run sort afterwards if you want alphabetical order.",
      },
    ],
  },

  "text-compare": {
    intro:
      "Paste the original on the left and the revision on the right to see which whole lines were added or removed. The comparison treats CRLF and LF as the same break. It does not highlight a changed word inside a line. Stay within 600 lines and 50,000 characters on each side.",
    sections: [
      {
        heading: "How to read the result",
        paragraphs: [
          "A removed line is text that was on the left and is not the same line on the right. An added line is new on the right. Changing a price on one line usually shows the old line as removed and the new line as added, because the match is the whole line.",
          "Reordering paragraphs looks like many removals and additions even when the words are the same. If you only care about wording, keep the paragraph order stable before you compare.",
        ],
      },
      {
        heading: "Line endings and limits",
        paragraphs: [
          "Windows and Unix line breaks are treated as equal, so a file saved on another computer does not show a change on every line for that reason alone. Extra spaces at the end of a line do count as a difference.",
          "If a side is over the line or character cap, shorten the excerpt. Compare one section at a time rather than an entire book.",
        ],
      },
      {
        heading: "What to compare it with",
        paragraphs: [
          "Use this for drafts, notices, and price lists. For a scanned PDF, extract the text first. For Kruti Dev versus Unicode, convert to one encoding before you compare or every line will look changed.",
        ],
      },
    ],
    examples: [
      {
        title: "A revised price list",
        body: "Paste yesterday’s list on the left and today’s on the right. Lines whose price changed show as a removal plus an addition. Unchanged rows stay quiet.",
      },
      {
        title: "Two copies of a leave letter",
        body: "Put the template on the left and your edited copy on the right. You should see the dates and the reason as the changed lines, not the salutation, if you left that paragraph intact.",
      },
    ],
    relatedLinks: [
      { href: "/bhashaverse", label: "BhashaVerse hub" },
      { href: "/tools/text/text-cleanup", label: "Clean text first" },
      { href: "/tools/text/letter-application-maker", label: "Letter maker" },
      { href: "/tools/docverse/pdf-text-extract", label: "Extract PDF text" },
      { href: "/tools/text", label: "TextVerse tools" },
    ],
    faqs: [
      {
        q: "Why does a one-word edit mark the whole line?",
        a: "The tool matches complete lines. A different word makes that line removed on the left and added on the right. It does not paint the single word.",
      },
      {
        q: "Do Windows and Mac line breaks show as changes?",
        a: "No. CRLF and LF are treated as the same line break. Spaces at the end of a line still count as a difference.",
      },
    ],
  },

  "html-converter": {
    intro:
      "Turn plain text or a Markdown excerpt into an HTML fragment you can copy or download. Plain text is escaped and split into paragraphs. Markdown covers common headings, lists, and tables. Raw HTML in the source is skipped, and a remote image becomes its alternative text rather than a request to another server.",
    sections: [
      {
        heading: "Plain text",
        paragraphs: [
          "Blank lines start a new paragraph. Characters such as < and & are escaped so the fragment will not run as markup. This is the right mode for notes that should stay text.",
        ],
      },
      {
        heading: "Markdown",
        paragraphs: [
          "A line that starts with ## becomes a second-level heading. Lists and simple tables follow common Markdown rules. If a construct is not supported, it stays as text in the fragment. Check the preview before you paste into a CMS.",
          "Do not rely on this for a full HTML document with head, scripts, or a theme. The result is a fragment.",
        ],
      },
      {
        heading: "Safety",
        paragraphs: [
          "Skipping raw HTML and remote images keeps the preview from loading someone else’s page or executing tags you pasted. If you need a real image, add it in your editor after you copy the fragment. Conversion runs locally.",
        ],
      },
    ],
    examples: [
      {
        title: "Notes into paragraphs",
        body: "Paste plain text with a blank line between ideas, convert, and copy the paragraphs into an article body. Angle brackets in the notes appear as text, not as tags.",
      },
      {
        title: "A Markdown heading and list",
        body: "Start with a ## heading and a bullet list, convert, and confirm the heading level in the fragment. Add images later in the CMS instead of pasting remote image URLs here.",
      },
    ],
    relatedLinks: [
      { href: "/bhashaverse", label: "BhashaVerse hub" },
      { href: "/tools/text/text-cleanup", label: "Clean the source text" },
      { href: "/tools/text/placeholder-text", label: "Placeholder paragraphs" },
      { href: "/tools/text/character-limits", label: "Character counter" },
      { href: "/tools/text", label: "TextVerse tools" },
    ],
    faqs: [
      {
        q: "Will pasted HTML run in the preview?",
        a: "Raw HTML is skipped rather than rendered as live markup. You get a fragment built from the text or Markdown rules, not an executable page.",
      },
      {
        q: "Can I convert a whole website template?",
        a: "No. The tool builds a fragment for headings, paragraphs, lists, and tables. Scripts, stylesheets, and remote images are out of scope.",
      },
    ],
  },

  "placeholder-text": {
    intro:
      "Generate one to twelve paragraphs of Lorem Ipsum for a layout or a draft template. The phrases come from a fixed set, so the same count produces the same filler and you can compare spacing without the words changing underneath you. It is not Hindi copy and it is not an article.",
    sections: [
      {
        heading: "How many paragraphs",
        paragraphs: [
          "Pick a count that matches the block you are designing. Three paragraphs are enough for a card. A longer count fills an article column. Generate again only if you change the count. The text is filler, so do not publish it.",
        ],
      },
      {
        heading: "What it is for",
        paragraphs: [
          "Use it to see line length, gaps, and heading space before real copy exists. For a character limit, paste a sample into the character counter instead. For a Hindi letter, use the application maker so the script matches the layout you will actually ship.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The generator does not ask for your content. Nothing is stored. Replace every paragraph before a page goes live.",
        ],
      },
    ],
    examples: [
      {
        title: "An article template",
        body: "Generate three paragraphs, drop them under a sample headline, and check the gap between paragraphs. Swap in the real story before you publish.",
      },
      {
        title: "A card with a short blurb",
        body: "Use a single paragraph so the card height matches a short description. A twelve-paragraph generate will overflow that layout on purpose.",
      },
    ],
    relatedLinks: [
      { href: "/bhashaverse", label: "BhashaVerse hub" },
      { href: "/tools/text/html-converter", label: "Turn text into HTML" },
      { href: "/tools/text/character-limits", label: "Measure a real title" },
      { href: "/tools/text/letter-application-maker", label: "Real letter drafts" },
      { href: "/tools/text", label: "TextVerse tools" },
    ],
    faqs: [
      {
        q: "Why does the same count look identical every time?",
        a: "The tool repeats a fixed sequence of Lorem Ipsum phrases so a layout test does not shift when you reload. Change the paragraph count if you need a different block of filler.",
      },
      {
        q: "Can I generate Hindi placeholder text here?",
        a: "No. This page is Latin Lorem Ipsum. For a Hindi draft, use the letter maker or type on BhashaVerse.",
      },
    ],
  },
};
