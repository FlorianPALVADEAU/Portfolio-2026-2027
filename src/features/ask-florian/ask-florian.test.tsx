import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "../../../messages/en.json";
import { AskFlorian } from ".";

const ID = "0123456789abcdef0123456789abcdef";

type Replies = { message: () => Response };

function stubApi({ message }: Replies) {
  const api = vi.fn(async (path: string, _init?: RequestInit) => {
    if (path.includes("suggestions")) return Response.json(["Who are you?"]);
    if (path.endsWith("/messages")) return message();
    return Response.json({ id: ID });
  });
  vi.stubGlobal("fetch", api);
  return api;
}

const answered = (next: string[]) => () =>
  new Response(
    [
      { type: "answer", text: "I am Florian.", lang: "en" },
      { type: "sources", items: [{ id: "profil", title: "Profile", link: null }] },
      { type: "suggestions", items: next },
    ]
      .map((event) => JSON.stringify(event))
      .join("\n"),
  );

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
  Element.prototype.scrollTo = () => {};
});

afterEach(() => vi.unstubAllGlobals());

describe("AskFlorian", () => {
  it("answers a suggested question and offers the next ones", async () => {
    stubApi({ message: answered(["What is Overbound?"]) });
    render(<AskFlorian locale="en" messages={messages.chat} />);

    fireEvent.click(screen.getByRole("button", { name: messages.chat.open }));
    fireEvent.click(await screen.findByRole("button", { name: "Who are you?" }));

    expect(await screen.findByText("Florian.")).toBeInTheDocument();
    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "What is Overbound?" })).toBeInTheDocument();
  });

  it("asks nothing of the API before it opens, and speaks English on the German site", async () => {
    const api = stubApi({ message: answered([]) });
    render(<AskFlorian locale="de" messages={messages.chat} />);
    expect(api).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: messages.chat.open }));

    expect(await screen.findByRole("button", { name: "Who are you?" })).toBeInTheDocument();
    expect(api.mock.calls[0]?.[0]).toBe("/api/chat/suggestions?lang=en");
  });

  it("explains a failure and tries the same question again", async () => {
    let up = false;
    stubApi({
      message: () => (up ? answered([])() : Response.json({ detail: "x" }, { status: 502 })),
    });
    render(<AskFlorian locale="en" messages={messages.chat} />);
    fireEvent.click(screen.getByRole("button", { name: messages.chat.open }));
    fireEvent.click(await screen.findByRole("button", { name: "Who are you?" }));
    expect(await screen.findByText(messages.chat.failures.network)).toBeInTheDocument();

    up = true;
    fireEvent.click(screen.getByRole("button", { name: messages.chat.retry }));

    expect(await screen.findByText(messages.chat.over)).toBeInTheDocument();
    expect(screen.queryByText(messages.chat.failures.network)).not.toBeInTheDocument();
  });
});
