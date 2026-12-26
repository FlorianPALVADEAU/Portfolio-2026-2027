import type { CSSProperties } from "react";
import { answerBlocks } from "./answer-blocks";
import type { ChatLang } from "./conversation";

/** Words fade in one after the other; `--i` is the rank of the word in the whole answer. */
function words(text: string, from: number) {
  return text.split(/(?<= )/).map((word, index) => (
    <span
      // biome-ignore lint/suspicious/noArrayIndexKey: an answer never changes once it is shown.
      key={index}
      className="chat-word"
      style={{ "--i": from + index } as CSSProperties}
    >
      {word}
    </span>
  ));
}

const countWords = (text: string) => text.split(" ").length;

export function ChatAnswer({ text, lang }: { text: string; lang: ChatLang }) {
  let rank = 0;
  const appear = (part: string) => {
    const from = rank;
    rank += countWords(part);
    return words(part, from);
  };

  return (
    <div lang={lang} className="flex flex-col gap-3">
      {answerBlocks(text, lang).map((block) =>
        block.type === "paragraph" ? (
          <p key={block.text}>{appear(block.text)}</p>
        ) : (
          <ul key={block.items.join()} className="flex list-disc flex-col gap-1 pl-4">
            {block.items.map((item) => {
              const cut = item.indexOf(":") + 1;
              return (
                <li key={item} className="marker:text-muted-foreground">
                  {cut > 0 && (
                    <strong className="font-semibold">{appear(item.slice(0, cut))}</strong>
                  )}
                  {appear(item.slice(cut))}
                </li>
              );
            })}
          </ul>
        ),
      )}
    </div>
  );
}
