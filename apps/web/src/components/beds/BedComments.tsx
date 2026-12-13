import { useAddBedCommentMutation } from "../../gql/graphql";
import { CommentLog, type LogComment } from "../ui/CommentLog";

interface BedCommentsProps {
  bedId: string;
  comments: LogComment[];
  editable: boolean;
}

/** The bed's comment log. */
export function BedComments({ bedId, comments, editable }: BedCommentsProps) {
  const [addComment] = useAddBedCommentMutation({ refetchQueries: ["BedDetail"], awaitRefetchQueries: true });
  return (
    <CommentLog
      comments={comments}
      editable={editable}
      placeholder="Add a note, e.g. how the bed is doing or what needs work"
      onAdd={(body) => addComment({ variables: { bedId, body } })}
    />
  );
}
