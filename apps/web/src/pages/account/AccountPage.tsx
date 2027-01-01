/**
 * @file The signed-in person's own account settings.
 */

import { PageLayout } from "../../components/layout/PageLayout";
import { TwoStepSignIn } from "../../components/account/TwoStepSignIn";
import { card, muted } from "../../components/ui/styles";
import { useAuthStore } from "../../stores/authStore";

/**
 * The account page.
 *
 * @returns The page.
 */
export function AccountPage() {
  const user = useAuthStore((s) => s.user);
  return (
    <PageLayout title="Account">
      <div style={{ maxWidth: "560px" }}>
        <section style={card} aria-labelledby="sign-in-heading">
          <h2 id="sign-in-heading" style={{ marginTop: 0 }}>
            Signing in
          </h2>
          <p>
            You sign in as <strong>{user?.email}</strong>.
          </p>
          <p style={muted}>To change your password, sign out, choose Sign in, then follow "Forgot your password?".</p>
        </section>
        <TwoStepSignIn />
      </div>
    </PageLayout>
  );
}
