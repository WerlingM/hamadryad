import { useState, type FormEvent } from "react";
import { errorMessage } from "../../lib/errors";
import { errorText, input, muted, primaryButton } from "./styles";

export interface LogComment {
  id: string;
  body: string;
  createdAt: string;
  author: { displayName: string };
}

interface CommentLogProps {
  comments: LogComment[];
  editable: boolean;
  placeholder: string;
  onAdd: (body: string) => Promise<unknown>;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

/** Dated, attributed notes, newest first, with a form to add one. Used for beds and plantings. */
export function CommentLog({ comments, editable, placeholder, onAdd }: CommentLogProps) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onAdd(body);
      setBody("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h3>Comments</h3>
      {editable && (
        <form onSubmit={handleSubmit} style={{ marginBottom: "12px" }}>
          <textarea
            style={{ ...input, minHeight: "60px", resize: "vertical" }}
            placeholder={placeholder}
            aria-label="New comment"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={5000}
            required
          />
          {error && <p style={errorText}>{error}</p>}
          <button type="submit" style={{ ...primaryButton, marginTop: "8px" }} disabled={saving || !body.trim()}>
            {saving ? "Adding…" : "Add comment"}
          </button>
        </form>
      )}
      {comments.length === 0 && <p style={muted}>No comments yet.</p>}
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {comments.map((c) => (
          <li key={c.id} style={{ borderTop: "1px solid var(--color-border-subtle)", padding: "8px 0" }}>
            <p style={{ ...muted, fontSize: "0.85em" }}>
              {c.author.displayName}, {formatDate(c.createdAt)}
            </p>
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{c.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
