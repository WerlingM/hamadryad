/**
 * @file Signing out of the app and of Cognito's sign-in pages.
 */

import { useApolloClient } from "@apollo/client";
import { useAuthStore } from "../stores/authStore";

/**
 * Provides the sign-out action. It ends the session on the server, clears the in-memory token and
 * cached data, then visits Cognito's sign-out page, which returns to /login.
 *
 * @returns A function that signs the person out.
 */
export function useSignOut() {
  const client = useApolloClient();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return async () => {
    const { url } = await fetch("/auth/logout", { method: "POST", credentials: "include" })
      .then((res) => res.json() as Promise<{ url: string }>)
      .catch(() => ({ url: "/login" }));
    clearAuth();
    await client.clearStore();
    window.location.assign(url);
  };
}
