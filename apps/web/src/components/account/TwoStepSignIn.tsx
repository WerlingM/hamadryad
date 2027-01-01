/**
 * @file The two-step sign-in section of the account page. Cognito shares the current setting only
 * after the password is confirmed, so until then it offers just that.
 */

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { errorMessage } from "../../lib/errors";
import {
  CONFIRM_URL,
  NeedsConfirmation,
  disableTwoStep,
  getTwoStep,
  startTwoStep,
  type AuthenticatorKey,
} from "../../lib/twoStep";
import { button, card, dangerButton, errorText, muted, primaryButton } from "../ui/styles";
import { AuthenticatorSetup } from "./AuthenticatorSetup";

/**
 * Turns two-step sign-in on or off.
 *
 * @returns The section.
 */
export function TwoStepSignIn() {
  const [params] = useSearchParams();
  const [confirmed, setConfirmed] = useState(params.has("confirmed"));
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [key, setKey] = useState<AuthenticatorKey | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    params.has("error") ? "Your password wasn't confirmed, so nothing was changed." : null
  );

  const fail = (err: unknown) => {
    if (err instanceof NeedsConfirmation) {
      setConfirmed(false);
      setKey(null);
    }
    // Arriving with an old link or after a reload isn't an error: the button says what to do.
    setError(err instanceof NeedsConfirmation && enabled === null ? null : errorMessage(err));
  };

  useEffect(() => {
    if (!confirmed) return;
    let cancelled = false;
    getTwoStep().then(
      (result) => !cancelled && setEnabled(result.enabled),
      (err) => !cancelled && fail(err)
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the confirmation changes
  }, [confirmed]);

  /** Runs one change, showing any error. */
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  /** Ends with a message. The API forgets the confirmation after each change, so the page does too. */
  const finish = (message: string) => {
    setKey(null);
    setError(null);
    setConfirmed(false);
    setEnabled(null);
    setDone(message);
  };

  const turnOff = () => {
    if (!window.confirm("Turn off two-step sign-in? Your password alone will be enough to sign in.")) return;
    void run(async () => {
      await disableTwoStep();
      finish("Two-step sign-in is off.");
    });
  };

  return (
    <section style={card} aria-labelledby="two-step-heading">
      <h2 id="two-step-heading" style={{ marginTop: 0 }}>
        Two-step sign-in
      </h2>
      <p style={muted}>Asks for a code from an app on your phone as well as your password, so a stolen password isn't enough.</p>
      {done && <p role="status">{done}</p>}
      {error && (
        <p role="alert" style={errorText}>
          {error}
        </p>
      )}

      {!confirmed && (
        <a href={CONFIRM_URL} style={done ? button : primaryButton}>
          {done ? "Change it again" : "Confirm your password to change this"}
        </a>
      )}
      {confirmed && enabled === null && !error && <p>Loading…</p>}
      {confirmed && enabled === false && !key && (
        <>
          <p>It's off.</p>
          <button style={primaryButton} disabled={busy} onClick={() => run(async () => setKey(await startTwoStep()))}>
            Set it up
          </button>
        </>
      )}
      {confirmed && key && (
        <AuthenticatorSetup
          authenticatorKey={key}
          onDone={() => finish("Two-step sign-in is on. You'll be asked for a code each time you sign in.")}
          onCancel={() => {
            setKey(null);
            setError(null);
          }}
          onError={fail}
        />
      )}
      {confirmed && enabled && (
        <>
          <p>It's on.</p>
          <button style={dangerButton} disabled={busy} onClick={turnOff}>
            Turn it off
          </button>
        </>
      )}
    </section>
  );
}
