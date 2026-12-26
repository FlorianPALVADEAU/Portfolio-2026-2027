import { describe, expect, it } from "vitest";
import { answerBlocks } from "./answer-blocks";

describe("answerBlocks", () => {
  it("groups consecutive items into one list between paragraphs", () => {
    expect(answerBlocks("My stack:\n- Front: React\n- Back: Java\nThat is it.", "en")).toEqual([
      { type: "paragraph", text: "My stack:" },
      { type: "list", items: ["Front: React", "Back: Java"] },
      { type: "paragraph", text: "That is it." },
    ]);
  });

  it("keeps French punctuation on the line of its word", () => {
    expect(answerBlocks("Ça va? « Oui » !", "fr")).toEqual([
      { type: "paragraph", text: "Ça va\u00a0? «\u00a0Oui\u00a0»\u00a0!" },
    ]);
  });
});
