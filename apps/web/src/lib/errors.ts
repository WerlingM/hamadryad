import { ApolloError } from "@apollo/client";

const OFFLINE = "Can't reach the server. Check your connection and try again.";
const SERVER = "Something went wrong on the server. Try again in a moment.";
const UNAVAILABLE = "The server isn't responding right now. Try again in a moment.";

function statusOf(err: unknown): number | undefined {
  return err && typeof err === "object" && "statusCode" in err && typeof err.statusCode === "number" ? err.statusCode : undefined;
}

/** A failure the user can act on (server or network), as opposed to a bug in the page. */
export function isExpectedFailure(err: unknown): boolean {
  return err instanceof ApolloError || (err instanceof TypeError && /fetch|network/i.test(err.message));
}

/** Best-effort user-facing message from an unknown thrown value. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApolloError) {
    const first = err.graphQLErrors[0];
    if (first) return first.extensions?.code === "INTERNAL_SERVER_ERROR" ? SERVER : first.message;
    const status = statusOf(err.networkError);
    if (status === 429) return "Too many requests. Wait a few minutes and try again.";
    // 502–504: the web server is up but the API behind it isn't answering.
    if (status !== undefined && status >= 502 && status <= 504) return UNAVAILABLE;
    if (status !== undefined && status >= 500) return SERVER;
    if (err.networkError) return OFFLINE;
  }
  if (err instanceof TypeError && isExpectedFailure(err)) return OFFLINE;
  return err instanceof Error ? err.message : "An unexpected error occurred.";
}
