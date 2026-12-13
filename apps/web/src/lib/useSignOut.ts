import { useApolloClient } from "@apollo/client";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";

/** Clears the refresh cookie (server-side, it's httpOnly), the in-memory token, and cached data. */
export function useSignOut() {
  const client = useApolloClient();
  const navigate = useNavigate();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return async () => {
    await fetch("/auth/logout", { method: "POST", credentials: "include" }).catch(() => undefined);
    clearAuth();
    await client.clearStore();
    navigate("/login", { replace: true });
  };
}
