export const MAX_TEXT_LENGTH = 100_000;
export const MAX_COMPARE_LENGTH = 50_000;
const MAX_COMPARE_LINES = 600;

const wordSegmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "word" }) : null;
const sentenceSegmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "sentence" }) : null;
const graphemeSegmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;

const lineBreak = /\r\n|[\r\n]/;
const paragraphsOf = (text: string) => text.replace(lineBreakGlobal, "\n")
  .split(/\n[^\S\n]*\n/).filter((part) => part.trim());
const lineBreakGlobal = /\r\n|[\r\n]/g;

export function textCounts(text: string) {
  let words = 0;
  for (const part of wordSegmenter?.segment(text) ?? text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)) {
    if (!("isWordLike" in part) || part.isWordLike) words++;
  }

  let characters = 0;
  for (const _ of graphemeSegmenter?.segment(text) ?? text) characters++;
  let sentences = 0;
  for (const part of sentenceSegmenter?.segment(text) ?? text.split(/[.!?。！？।]+/u)) {
    if (/[\p{L}\p{N}]/u.test(typeof part === "string" ? part : part.segment)) sentences++;
  }

  return {
    words,
    characters,
    lines: text ? text.split(lineBreak).length : 0,
    sentences,
    paragraphs: paragraphsOf(text).length,
  };
}

export const transformations = {
  uppercase: "Uppercase",
  lowercase: "Lowercase",
  title: "Title case",
  sentence: "Sentence case",
  duplicates: "Remove duplicate lines",
  spaces: "Remove extra spaces",
  blanks: "Remove empty lines",
  sort: "Sort lines alphabetically",
  reverse: "Reverse text",
  replace: "Find and replace",
  slug: "Create URL slug",
} as const;
export type TextTransformation = keyof typeof transformations;

const capitalize = (text: string) => text.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase());

export function transformText(text: string, operation: TextTransformation, find = "", replacement = "") {
  switch (operation) {
    case "uppercase": return text.toLocaleUpperCase();
    case "lowercase": return text.toLocaleLowerCase();
    case "title": return text.toLocaleLowerCase().replace(/[\p{L}\p{M}][\p{L}\p{M}\p{N}'’]*/gu, capitalize);
    case "sentence": {
      if (!sentenceSegmenter) return text.toLocaleLowerCase().replace(/(^|[.!?。！？।][^\p{L}]*)(\p{L})/gu, (_, prefix: string, letter: string) => prefix + letter.toLocaleUpperCase());
      return Array.from(sentenceSegmenter.segment(text), ({ segment }) => capitalize(segment.toLocaleLowerCase())).join("");
    }
    case "duplicates": return [...new Set(text.split(lineBreak))].join("\n");
    case "spaces": return text.split(lineBreak).map((line) => line.trim().replace(/[^\S\r\n]+/g, " ")).join("\n");
    case "blanks": return text.split(lineBreak).filter((line) => line.trim()).join("\n");
    case "sort": return text.split(lineBreak).sort(new Intl.Collator().compare).join("\n");
    case "reverse": return (graphemeSegmenter
      ? Array.from(graphemeSegmenter.segment(text), ({ segment }) => segment)
      : Array.from(text)).reverse().join("");
    case "replace": {
      if (!find) throw new Error("Enter the text to find.");
      const parts = text.split(find);
      const length = text.length + (parts.length - 1) * (replacement.length - find.length);
      if (length > MAX_TEXT_LENGTH * 2) throw new Error("The replacement output is too long.");
      return parts.join(replacement);
    }
    case "slug": return text.normalize("NFKC").toLocaleLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  }
}

export function plainTextToHtml(text: string) {
  const escape = (value: string) => value.replace(/[&<>]/g, (character) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[character] ?? character
  ));
  return paragraphsOf(text).map((paragraph) => (
    `<p>${escape(paragraph.trim()).replace(/\n/g, "<br>\n")}</p>`
  )).join("\n");
}

type ComparedLine = { type: "unchanged" | "removed" | "added"; text: string };

export function compareLines(original: string, revised: string): ComparedLine[] {
  const before = original ? original.split(lineBreak) : [];
  const after = revised ? revised.split(lineBreak) : [];
  if (Math.max(before.length, after.length) > MAX_COMPARE_LINES || Math.max(original.length, revised.length) > MAX_COMPARE_LENGTH) {
    throw new Error("Compare up to 600 lines and 50,000 characters per version.");
  }

  const columns = after.length + 1;
  const lengths = new Uint16Array((before.length + 1) * columns);
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      const index = i * columns + j;
      lengths[index] = before[i] === after[j] ? 1 + lengths[index + columns + 1]
        : Math.max(lengths[index + columns], lengths[index + 1]);
    }
  }

  const result: ComparedLine[] = [];
  let i = 0;
  let j = 0;
  while (i < before.length || j < after.length) {
    if (i < before.length && j < after.length && before[i] === after[j]) {
      result.push({ type: "unchanged", text: before[i++] });
      j++;
    } else if (i < before.length && (j === after.length || lengths[(i + 1) * columns + j] >= lengths[i * columns + j + 1])) {
      result.push({ type: "removed", text: before[i++] });
    } else {
      result.push({ type: "added", text: after[j++] });
    }
  }
  return result;
}
