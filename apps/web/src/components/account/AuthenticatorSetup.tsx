/**
 * @file The steps for connecting an authenticator app.
 */

import { useState, type FormEvent } from "react";
import { enableTwoStep, type AuthenticatorKey } from "../../lib/twoStep";
import { QrCode } from "../ui/QrCode";
import { button, input, muted, primaryButton, row } from "../ui/styles";

interface AuthenticatorSetupProps {
  authenticatorKey: AuthenticatorKey;
  onDone: () => void;
  onCancel: () => void;
  onError: (err: unknown) => void;
}

/**
 * Shows the key to scan, then asks for a code to prove it worked.
 *
 * @param props - The key, and what to do when setup finishes, is cancelled or fails.
 * @returns The setup form.
 */
export function AuthenticatorSetup({ authenticatorKey, onDone, onCancel, onError }: AuthenticatorSetupProps) {
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await enableTwoStep(code);
      onDone();
    } catch (err) {
      setCode("");
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <p>1. In an authenticator app on your phone, such as Google Authenticator, Microsoft Authenticator or 1Password, add an account and scan this code.</p>
      <QrCode value={authenticatorKey.uri} label="QR code for your authenticator app" />
      <p style={muted}>
        Can't scan it? Enter this key instead:
        <br />
        <code style={{ overflowWrap: "anywhere" }}>{authenticatorKey.secret.replace(/(.{4})(?=.)/g, "$1 ")}</code>
      </p>
      <label>
        2. Enter the 6-digit code the app shows.
        <input
          style={{ ...input, maxWidth: "160px" }}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\s*\d{3}\s*\d{3}\s*"
          title="6 digits"
          required
        />
      </label>
      <div style={{ ...row, marginTop: "12px" }}>
        <button type="submit" style={primaryButton} disabled={saving}>
          {saving ? "Turning on…" : "Turn on"}
        </button>
        <button type="button" style={button} onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
