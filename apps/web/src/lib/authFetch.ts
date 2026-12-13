import { useAuthStore } from "../stores/authStore";

/** Swap the refresh cookie for a new access token, or null if the session is over. */
async function refreshToken(): Promise<string | null> {
  const res = await fetch("/auth/refresh", { method: "POST", credentials: "include" });
  if (!res.ok) return null;
  const { token } = (await res.json()) as { token: string };
  const { user, setAuth } = useAuthStore.getState();
  if (user) setAuth(token, user);
  return token;
}

/** fetch() for REST endpoints that need the access token; refreshes it once on a 401 and retries. */
export async function authFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const send = (token: string | null) =>
    fetch(url, { ...init, headers: { ...init.headers, ...(token ? { authorization: `Bearer ${token}` } : {}) } });

  const res = await send(useAuthStore.getState().token);
  if (res.status !== 401) return res;
  const token = await refreshToken();
  return token ? send(token) : res;
}
