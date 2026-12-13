import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import { useLoginMutation } from "../gql/graphql";
import { errorText, input, primaryButton } from "../components/ui/styles";

export function Login() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [login, { loading }] = useLoginMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const result = await login({
        variables: { input: { email, password } },
      });

      const payload = result.data?.login;
      if (!payload) {
        setError("Login failed. Please try again.");
        return;
      }

      setAuth(payload.token, payload.user);
      navigate("/homes", { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    }
  };

  return (
    <div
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
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          width: "300px",
        }}
      >
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            style={input}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            style={input}
          />
        </label>
        {error && <p style={{ ...errorText, margin: 0 }}>{error}</p>}
        <button type="submit" disabled={loading} style={{ ...primaryButton, justifyContent: "center", padding: "10px" }}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
