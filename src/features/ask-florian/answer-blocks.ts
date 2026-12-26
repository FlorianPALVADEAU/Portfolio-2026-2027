import type { ChatLang } from "./conversation";

type AnswerBlock = { type: "paragraph"; text: string } | { type: "list"; items: string[] };

const ITEM = /^[-*•] /;

/** French punctuation keeps to its word, so a "?" never starts a line. */
export const glue = (text: string) =>
  text.replace(/ (?=[!?;:»%]|\d{3}\b)/g, "\u00a0").replace(/« /g, "«\u00a0");

/** Splits an answer into paragraphs and lists, and restores the spaces French puts before signs. */
export function answerBlocks(text: string, lang: ChatLang): AnswerBlock[] {
  const typeset = glue(lang === "fr" ? text.replace(/(\p{L})(?=[!?;])/gu, "$1 ") : text);
  const blocks: AnswerBlock[] = [];
  for (const line of typeset.split("\n").filter(Boolean)) {
    const last = blocks.at(-1);
    if (!ITEM.test(line)) blocks.push({ type: "paragraph", text: line });
    else if (last?.type === "list") last.items.push(line.replace(ITEM, ""));
    else blocks.push({ type: "list", items: [line.replace(ITEM, "")] });
  }
  return blocks;
}
