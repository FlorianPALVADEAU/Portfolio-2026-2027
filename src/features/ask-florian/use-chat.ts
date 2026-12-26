import { useCallback, useRef, useState } from "react";
import {
  ChatError,
  type ChatEvent,
  type ChatLang,
  newConversation,
  type Source,
} from "./conversation";

type Failure = "network" | "limited" | "daily";
export type Exchange = {
  id: number;
  question: string;
  answer?: { text: string; lang: ChatLang };
  sources?: Source[];
  failure?: Failure;
};

/** The question settles before the answer, even when the answer is instant. */
const PAUSE_MS = 450;

function failureOf(error: unknown): Failure {
  if (!(error instanceof ChatError)) return "network";
  if (error.detail === "daily_limit") return "daily";
  return error.status === 429 ? "limited" : "network";
}

/** What an exchange shows of the events of the API. */
function contentOf(events: readonly ChatEvent[]): Pick<Exchange, "answer" | "sources"> {
  const answer = events.find((event) => event.type === "answer");
  const sources = events.find((event) => event.type === "sources");
  return {
    ...(answer ? { answer: { text: answer.text, lang: answer.lang } } : {}),
    ...(sources ? { sources: sources.items } : {}),
  };
}

/** State of the chat: what was said, what can be asked next, and whether an answer is on its way. */
export function useChat(lang: ChatLang) {
  const [conversation] = useState(() => newConversation(lang));
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  /** The conversation reached the last message the API accepts. */
  const [over, setOver] = useState(false);
  const count = useRef(0);

  const loadSuggestions = useCallback(async () => {
    try {
      setSuggestions(await conversation.suggestions());
    } catch {
      // The visitor can still type a question.
    }
  }, [conversation]);

  async function ask(input: string, before = exchanges) {
    const question = input.trim();
    if (!question || busy || over) return;
    count.current += 1;
    const exchange: Exchange = { id: count.current, question };
    setBusy(true);
    setExchanges([...before, exchange]);

    const done = { ...exchange };
    try {
      const [events] = await Promise.all([
        conversation.send(question),
        new Promise((resolve) => setTimeout(resolve, PAUSE_MS)),
      ]);
      Object.assign(done, contentOf(events));
      const next = events.find((event) => event.type === "suggestions")?.items ?? [];
      setSuggestions(next);
      setOver(next.length === 0);
    } catch (error) {
      done.failure = failureOf(error);
    }
    setExchanges([...before, done]);
    setBusy(false);
  }

  function retry() {
    const last = exchanges.at(-1);
    if (last) void ask(last.question, exchanges.slice(0, -1));
  }

  function restart() {
    conversation.close();
    setExchanges([]);
    setOver(false);
    void loadSuggestions();
  }

  return { exchanges, suggestions, busy, over, ask, retry, restart, loadSuggestions };
}
