export type ChatLang = "fr" | "en";
export type Source = { id: string; title: string; link: string | null };
export type ChatEvent =
  | { type: "answer"; text: string; lang: ChatLang }
  | { type: "sources"; items: Source[] }
  | { type: "suggestions"; items: string[] }
  | { type: "show_evidence" };

/** A little more than the server allows itself, so its own answer always arrives first. */
const TIMEOUT_MS = 28_000;

export class ChatError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(`HTTP ${status}: ${detail}`);
  }
}

async function call(path: string, init?: RequestInit): Promise<Response> {
  const reply = await fetch(`/api/chat/${path}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...init,
  });
  if (reply.ok) return reply;
  const body: { detail?: unknown } | null = await reply.json().catch(() => null);
  throw new ChatError(reply.status, typeof body?.detail === "string" ? body.detail : "");
}

const post = (path: string, body: unknown) =>
  call(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

/** One conversation with the API, opened with the first message. */
export function newConversation(lang: ChatLang) {
  let id: string | null = null;

  const open = async () => {
    const opened: { id: string } = await (await post("conversations", { lang })).json();
    id = opened.id;
  };
  const message = (text: string) => post(`conversations/${id}/messages`, { text, lang });

  return {
    async send(text: string): Promise<ChatEvent[]> {
      if (!id) await open();
      const reply = await message(text).catch(async (error: unknown) => {
        if (!(error instanceof ChatError && error.status === 404)) throw error;
        // The API forgets a conversation after 30 idle minutes: open a new one, once.
        await open();
        return message(text);
      });
      return (await reply.text())
        .trim()
        .split("\n")
        .map((line) => JSON.parse(line) as ChatEvent);
    },
    /** The questions offered before the first message. */
    async suggestions(): Promise<string[]> {
      return (await call(`suggestions?lang=${lang}`)).json();
    },
    close() {
      if (id) call(`conversations/${id}`, { method: "DELETE" }).catch(() => {});
      id = null;
    },
  };
}
