import { useState, type FormEvent } from "react";
import { useAddBedCommentMutation, type BedDetailQuery } from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";
import { errorText, input, muted, primaryButton } from "../ui/styles";

type Comment = NonNullable<BedDetailQuery["bed"]>["comments"][number];

interface BedCommentsProps {
  bedId: string;
  comments: Comment[];
  editable: boolean;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

/** Dated, attributed notes on a bed, newest first. */
export function BedComments({ bedId, comments, editable }: BedCommentsProps) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [addComment, { loading }] = useAddBedCommentMutation({
    refetchQueries: ["BedDetail"],
    awaitRefetchQueries: true,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await addComment({ variables: { bedId, body } });
      setBody("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <section>
      <h3>Comments</h3>
      {editable && (
        <form onSubmit={handleSubmit} style={{ marginBottom: "12px" }}>
          <textarea
            style={{ ...input, minHeight: "60px", resize: "vertical" }}
            placeholder="Add a note, e.g. what you planted or how it's doing"
            aria-label="New comment"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={5000}
            required
          />
          {error && <p style={errorText}>{error}</p>}
          <button type="submit" style={{ ...primaryButton, marginTop: "8px" }} disabled={loading || !body.trim()}>
            {loading ? "Adding…" : "Add comment"}
          </button>
        </form>
      )}
      {comments.length === 0 && <p style={muted}>No comments yet.</p>}
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {comments.map((c) => (
          <li key={c.id} style={{ borderTop: "1px solid var(--color-border-subtle)", padding: "8px 0" }}>
            <p style={{ ...muted, fontSize: "0.85em" }}>
              {c.author.displayName} · {formatDate(c.createdAt)}
            </p>
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{c.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
