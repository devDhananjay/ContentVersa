export const TEXTVERSE_PATH = "/tools/text";
export const YOUTUBE_TITLE_SOURCE = "https://support.google.com/youtube/answer/57404?hl=en";

export const textverseTools = {
  "text-cleanup": {
    title: "Text Cleanup and Case Converter",
    description: "Change case, remove duplicate or empty lines, fix spacing, sort, reverse, replace text, or create a URL slug.",
    guide: "Choose one operation at a time and review the output before using it as your next input. Find and replace matches literal, case-sensitive text. Sorting uses the browser's language rules.",
    example: "Removing duplicate lines from apple, pear, apple keeps the first apple and the pear in their original order.",
    keywords: "uppercase lowercase title sentence case duplicates empty whitespace spaces sort reverse find replace slug",
  },
  "text-compare": {
    title: "Compare Text",
    description: "Compare two versions of a document and see added and removed lines.",
    guide: "Paste the original on the left and the revised text on the right. The comparison matches whole lines and treats CRLF and LF as the same line break. Compare up to 600 lines and 50,000 characters per version.",
    example: "Changing a price on one line marks the old price line as removed and the new price line as added.",
    keywords: "diff text comparison changed lines added removed original revised",
  },
  "html-converter": {
    title: "Text and Markdown to HTML",
    description: "Convert plain text or Markdown to an HTML fragment and copy or download the result.",
    guide: "Plain text is escaped and grouped into paragraphs. Markdown supports common formatting, lists and tables. Raw HTML is skipped, and remote images are represented by their alternative text.",
    example: "A Markdown line beginning with ## becomes a second-level heading.",
    keywords: "markdown text html converter export markup table",
  },
  "placeholder-text": {
    title: "Lorem Ipsum Generator",
    description: "Generate one to twelve paragraphs of filler text for layouts and drafts.",
    guide: "Choose a paragraph count and generate placeholder text. The tool uses a fixed selection of traditional Lorem Ipsum phrases so layout tests can be repeated.",
    example: "Generate three paragraphs to check the spacing of a new article template.",
    keywords: "lorem ipsum dummy sample placeholder text",
  },
  "password-generator": {
    title: "Random Password Generator",
    description: "Generate a password on this device using the browser's cryptographic random number generator.",
    guide: "Choose a length and the character groups allowed by the site. The generator includes at least one character from every selected group. Copy the result to your password manager.",
    example: "Use a longer password when a site only accepts letters and numbers.",
    keywords: "strong random password secure random letters digits symbols",
  },
  "character-limits": {
    title: "Social and SEO Character Counter",
    description: "Count characters in YouTube titles, social posts and SEO metadata, with optional length targets.",
    guide: "YouTube documents a 100-character video title limit. For social posts, enter the limit for your platform. SEO title and description lengths do not determine how much text a search result will display.",
    example: "Set a custom target to measure how much space is left in a title you are drafting.",
    keywords: "youtube title character count social post meta title description seo length",
  },
  "kruti-dev-unicode": {
    title: "Kruti Dev to Unicode & Mangal Converter",
    description: "Convert Kruti Dev 010 text to Unicode (Mangal) Hindi and back locally in your browser for govt typing & office documents.",
    guide: "Paste Kruti Dev or Unicode Hindi text, select the direction and copy the converted output immediately.",
    example: "Useful when opening legacy Kruti Dev documents on modern Unicode systems.",
    keywords: "kruti dev to unicode unicode to kruti dev mangal hindi font converter कृति देव यूनिकोड कृति देव से यूनिकोड मंगल फॉन्ट कन्वर्टर हिंदी कन्वर्टर",
  },
  "voice-to-text": {
    title: "Voice to Text Online — Multilingual Dictation & Text to Speech",
    description: "Convert live speech or audio files to editable text. Dictate in Hindi, English, Spanish and more, then copy or download TXT.",
    guide: "Choose the spoken language, click Start dictation, and allow the microphone. Use Record or upload if live dictation is unavailable. Edit and export the transcript.",
    example: "Dictate meeting notes, a Hindi draft or a voice message, then correct names and download the transcript.",
    keywords: "hindi voice typing english speech to text hindi text to speech हिंदी वॉइस टाइपिंग बोलना लिखना हिंदी स्पीच टू टेक्स्ट",
  },
  "letter-application-maker": {
    title: "Leave Application Generator — English & Hindi Letters",
    description: "Write a leave application in English or Hindi. Fill in the dates and reason, then copy or download it. Includes templates for bank and office letters.",
    guide: "Choose a template, enter recipient, dates and reason, then copy or download as .TXT.",
    example: "Create a clean two-day leave application in English or Hindi in seconds.",
    keywords: "leave application generator hindi letter generator formal letter application writing आवेदन पत्र छुट्टी का पत्र हिन्दी आवेदन औपचारिक पत्र",
  },
} as const;

export type TextverseTool = keyof typeof textverseTools;

export function isTextverseTool(slug: string): slug is TextverseTool {
  return Object.hasOwn(textverseTools, slug);
}
