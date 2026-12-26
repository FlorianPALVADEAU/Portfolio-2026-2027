"use client";

import type { ReactNode } from "react";
import { openChat } from "./open-chat";

/** A button that opens the chat from inside a page; its look belongs to whoever places it. */
export function ChatTrigger({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      data-sound="open"
      aria-haspopup="dialog"
      onClick={openChat}
      className={className}
    >
      {children}
    </button>
  );
}
