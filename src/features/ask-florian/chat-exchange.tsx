import Image from "next/image";
import { Link } from "@/components/atoms/link";
import type { Messages } from "@/lib/i18n";
import { glue } from "./answer-blocks";
import { ChatAnswer } from "./chat-answer";
import type { Exchange } from "./use-chat";

const MAX_SOURCES = 3;

type ChatExchangeProps = {
  exchange: Exchange;
  pending: boolean;
  messages: Messages["chat"];
};

/** One question of the visitor and what came back: an answer with its sources, or a failure. */
export function ChatExchange({ exchange, pending, messages }: ChatExchangeProps) {
  const { question, answer, sources = [], failure } = exchange;

  return (
    <div className="flex flex-col gap-4">
      <p className="ml-auto w-fit max-w-[85%] rounded-xl bg-muted px-4 py-2.5 whitespace-pre-line wrap-anywhere">
        <span className="sr-only">{messages.you} </span>
        {glue(question)}
      </p>
      <div aria-live="polite" className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Image
            src="/brand/chat-portrait.webp"
            alt=""
            width={28}
            height={28}
            className="size-7 rounded-full"
          />
          Florian
          <span className="rounded-full border border-border px-1.5 text-xs font-medium text-muted-foreground">
            {messages.ai}
          </span>
        </p>
        {answer && <ChatAnswer text={answer.text} lang={answer.lang} />}
        {failure && <p>{messages.failures[failure]}</p>}
        {pending && (
          <p className="flex gap-1.5 py-2">
            <span className="sr-only">{messages.typing}</span>
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                aria-hidden="true"
                style={{ animationDelay: `${dot * 150}ms` }}
                className="size-2 animate-pulse rounded-full bg-muted-foreground motion-reduce:animate-none"
              />
            ))}
          </p>
        )}
        {sources.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {messages.sources}{" "}
            {sources.slice(0, MAX_SOURCES).map(({ id, title, link }, index) => (
              <span key={id}>
                {index > 0 && " · "}
                {link ? (
                  <Link href={link} external>
                    {title}
                    <span className="sr-only"> ({messages.newTab})</span>
                  </Link>
                ) : (
                  title
                )}
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
