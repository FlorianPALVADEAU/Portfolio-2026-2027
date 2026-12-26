"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { Button } from "@/components/atoms/button";
import { Icon } from "@/components/atoms/icon";
import type { Locale, Messages } from "@/lib/i18n";
import { prefersReducedMotion } from "@/lib/motion";
import { glue } from "./answer-blocks";
import { ChatExchange } from "./chat-exchange";
import { ChatForm } from "./chat-form";
import { onOpenChat, openChat } from "./open-chat";
import { useChat } from "./use-chat";

/** Space kept above the latest question once it is at the top of the list, in pixels. */
const GAP_ABOVE_QUESTION = 16;

type AskFlorianProps = { locale: Locale; messages: Messages["chat"] };

/**
 * The chat with the AI that answers for Florian: a button in the corner of every page and the
 * native modal it opens. It lives in the layout, so a conversation survives a change of page.
 */
export function AskFlorian({ locale, messages }: AskFlorianProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const latest = useRef<HTMLLIElement>(null);
  const top = useRef<HTMLDivElement>(null);
  // The API speaks French and English; the German site gets the English answers.
  const chat = useChat(locale === "fr" ? "fr" : "en");
  const { exchanges, suggestions, busy, over, loadSuggestions } = chat;
  const started = exchanges.length > 0;
  const failed = exchanges.at(-1)?.failure === "network";
  const missing = !started && suggestions.length === 0;

  useEffect(
    () =>
      onOpenChat(() => {
        dialog.current?.showModal();
        if (missing) void loadSuggestions();
      }),
    [loadSuggestions, missing],
  );

  useEffect(() => {
    const question = latest.current;
    if (!question) return;
    // Scrolls the list alone: `scrollIntoView` would also move the dialog around it.
    top.current?.scrollTo({
      top: question.offsetTop - GAP_ABOVE_QUESTION,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    if (!busy) return;
    // The clicked question is gone: keep the keyboard where the answer appears.
    if (
      !dialog.current?.contains(document.activeElement) ||
      document.activeElement === dialog.current
    )
      latest.current?.focus({ preventScroll: true });
  }, [busy]);

  function restart() {
    chat.restart();
    top.current?.focus();
  }

  return (
    <>
      <button
        type="button"
        data-chat-launcher=""
        data-sound="open"
        aria-haspopup="dialog"
        aria-label={messages.open}
        onClick={openChat}
        className="pill-in fixed right-4 bottom-4 z-40 flex cursor-pointer items-center gap-2.5 rounded-full border border-border bg-background p-1.5 text-sm font-medium text-foreground transition-colors hover:border-accent focus-visible:outline-offset-4 md:pr-5 lg:right-6 lg:bottom-6 max-lg:[body:has([data-foot-bar])_&]:bottom-20"
      >
        <Image
          src="/brand/chat-portrait.webp"
          alt=""
          width={44}
          height={44}
          className="size-11 rounded-full md:size-9"
        />
        <span className="hidden md:inline">{messages.open}</span>
      </button>

      <dialog
        ref={dialog}
        aria-label={messages.title}
        onPointerDown={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        className="dialog-in m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-background p-0 text-base text-foreground backdrop:bg-black/40 sm:mt-auto sm:mr-4 sm:mb-4 sm:ml-auto sm:h-[min(44rem,calc(100dvh-2rem))] sm:w-[27rem] sm:rounded-xl sm:border sm:border-border lg:mr-6 lg:mb-6"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-border py-2 pr-2 pl-4">
            <h2 className="font-semibold tracking-tight">{messages.title}</h2>
            <Button
              variant="ghost"
              size="icon"
              data-sound="close"
              aria-label={messages.close}
              onClick={() => dialog.current?.close()}
            >
              <Icon icon={X} size="sm" />
            </Button>
          </div>

          <div
            ref={top}
            tabIndex={-1}
            data-lenis-prevent=""
            className="relative flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-4 outline-none"
          >
            {!started && <p>{messages.lead}</p>}
            {started && (
              <ol className="flex flex-col gap-8">
                {exchanges.map((exchange, index) => {
                  const last = index === exchanges.length - 1;
                  return (
                    <li
                      key={exchange.id}
                      ref={last ? latest : undefined}
                      tabIndex={-1}
                      className="outline-none"
                    >
                      <ChatExchange
                        exchange={exchange}
                        pending={last && busy}
                        messages={messages}
                      />
                    </li>
                  );
                })}
              </ol>
            )}
            {!busy && failed && (
              <Button variant="outline" onClick={chat.retry} className="self-start">
                {messages.retry}
              </Button>
            )}
            {over && <p>{messages.over}</p>}
            {!(busy || over) && suggestions.length > 0 && (
              <fieldset className="flex flex-col items-start gap-2">
                <legend className="mb-2 text-sm text-muted-foreground">
                  {started ? messages.next : messages.pick}
                </legend>
                {suggestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => void chat.ask(question)}
                    className="min-h-11 cursor-pointer rounded-md border border-border bg-surface px-4 py-2 text-left text-base transition-colors hover:border-accent"
                  >
                    {glue(question)}
                  </button>
                ))}
              </fieldset>
            )}
          </div>

          <div className="flex flex-col gap-2 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <ChatForm
              label={messages.question}
              sendLabel={messages.send}
              busy={busy}
              over={over}
              onAsk={(question) => void chat.ask(question)}
            />
            <p className="text-center text-xs text-muted-foreground">
              {messages.note}{" "}
              {started && !busy && (
                <button
                  type="button"
                  onClick={restart}
                  className="cursor-pointer underline underline-offset-4"
                >
                  {messages.restart}
                </button>
              )}
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
