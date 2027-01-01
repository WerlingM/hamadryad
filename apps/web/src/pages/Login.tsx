/**
 * @file Where people land when they aren't signed in. Signing in itself happens on Cognito's
 * pages, which the API sends the browser to.
 */

import { useLocation, useSearchParams } from "react-router-dom";
import { errorText, primaryButton } from "../components/ui/styles";

/** Messages for the ?error= values the API's sign-in callback returns with. */
const ERRORS: Record<string, string> = {
  account: "You're signed in, but that email address can't be matched to an account here. Ask whoever invited you for help.",
  "sign-in": "Signing in didn't finish. Please try again.",
};

/**
 * The sign-in page.
 *
 * @returns The page.
 */
export function Login() {
  const error = useSearchParams()[0].get("error");
  // Set by ProtectedRoute, to come back to the page that was asked for.
  const { from } = (useLocation().state as { from?: string } | null) ?? {};

  return (
    <main
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
      }}
    >
      <img src="/logo.svg" alt="" width={72} height={72} />
      <h1 style={{ marginTop: "12px" }}>Hamadryad</h1>
      {error && (
        <p role="alert" style={{ ...errorText, maxWidth: "340px", textAlign: "center" }}>
          {ERRORS[error] ?? ERRORS["sign-in"]}
        </p>
      )}
      <a
        href={`/auth/login?returnTo=${encodeURIComponent(from ?? "/homes")}`}
        style={{ ...primaryButton, justifyContent: "center", padding: "10px 32px", textDecoration: "none" }}
      >
        Sign in
      </a>
    </main>
  );
}
