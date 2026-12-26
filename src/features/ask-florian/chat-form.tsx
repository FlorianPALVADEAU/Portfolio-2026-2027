import { ArrowUp } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useState } from "react";
import { Button } from "@/components/atoms/button";
import { Icon } from "@/components/atoms/icon";

/** The longest question the API accepts. */
const MAX_LENGTH = 500;

type ChatFormProps = {
  label: string;
  sendLabel: string;
  busy: boolean;
  over: boolean;
  onAsk: (question: string) => void;
};

/** The field for a question of one's own; Enter sends it, Shift+Enter starts a new line. */
export function ChatForm({ label, sendLabel, busy, over, onAsk }: ChatFormProps) {
  const [draft, setDraft] = useState("");
  const ready = !(busy || over) && draft.trim() !== "";

  function submit() {
    if (!ready) return;
    onAsk(draft);
    setDraft("");
  }

  return (
    <form
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        submit();
      }}
      className="flex items-end gap-2 rounded-xl border border-border bg-surface p-1.5 has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-ring"
    >
      <textarea
        rows={1}
        maxLength={MAX_LENGTH}
        value={draft}
        placeholder={label}
        aria-label={label}
        enterKeyHint="send"
        disabled={over}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          submit();
        }}
        className="field-sizing-content max-h-32 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-3 py-2 text-base outline-none placeholder:text-muted-foreground"
      />
      <Button type="submit" size="icon" aria-label={sendLabel} disabled={!ready}>
        <Icon icon={ArrowUp} />
      </Button>
    </form>
  );
}
