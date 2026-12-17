import { useState } from "react";
import { MessageSquarePlus, Trash2 } from "lucide-react";
import type { PlanNote } from "../../lib/plan/planModel";
import { button, input, primaryButton } from "../ui/styles";

interface PlanNoteBarProps {
  adding: boolean;
  pending: boolean;
  selected: PlanNote | null;
  busy: boolean;
  onStartAdding: () => void;
  onCancel: () => void;
  onCreate: (text: string) => void;
  onSaveText: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}

/** Adding a note, typing a new one, or changing the selected one's text. */
export function PlanNoteBar({ adding, pending, selected, busy, onStartAdding, onCancel, onCreate, onSaveText, onDelete }: PlanNoteBarProps) {
  const [text, setText] = useState(selected?.text ?? "");

  if (pending || selected) {
    const submit = () => (selected ? onSaveText(selected.id, text) : onCreate(text));
    return (
      <form
        className="plan-toolbar__notes"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) submit();
        }}
      >
        <label className="plan-toolbar__note-text">
          <span className="visually-hidden">Note text</span>
          <input style={{ ...input, marginTop: 0 }} value={text} maxLength={300} autoFocus placeholder="Note, e.g. Keep clear for the hose" onChange={(e) => setText(e.target.value)} />
        </label>
        <button type="submit" style={primaryButton} disabled={busy || !text.trim() || text === selected?.text}>
          {selected ? "Save note" : "Add note"}
        </button>
        {selected && (
          <button type="button" style={{ ...button, color: "var(--color-danger)" }} disabled={busy} onClick={() => onDelete(selected.id)}>
            <Trash2 size={16} aria-hidden />
            Delete
          </button>
        )}
        <button type="button" style={button} onClick={onCancel}>
          {selected ? "Done" : "Cancel"}
        </button>
        {selected && <p className="plan-toolbar__hint">Drag the note to move its text; drag the ringed dot to move what it points to.</p>}
      </form>
    );
  }
  if (adding) {
    return (
      <div className="plan-toolbar__notes">
        <p className="plan-toolbar__hint" style={{ flexBasis: "auto" }}>
          Click the spot on the plan the note is about.
        </p>
        <button type="button" style={button} onClick={onCancel}>
          Cancel
        </button>
      </div>
    );
  }
  return (
    <button type="button" style={button} onClick={onStartAdding}>
      <MessageSquarePlus size={16} aria-hidden />
      Add a note
    </button>
  );
}
