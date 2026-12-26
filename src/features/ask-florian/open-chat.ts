/** Address a content link uses to open the chat instead of leaving the page. */
export const CHAT_HREF = "#chat";

const OPEN_EVENT = "ask-florian:open";

export function openChat() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** Calls `open` whenever a trigger anywhere on the page asks for the chat. */
export function onOpenChat(open: () => void): () => void {
  window.addEventListener(OPEN_EVENT, open);
  return () => window.removeEventListener(OPEN_EVENT, open);
}
