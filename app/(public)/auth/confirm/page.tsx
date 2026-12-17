import { AuthPage } from "../../../../components/auth/auth-page";
import { ConfirmLinkForm } from "../../../../components/auth/confirm-link-form";
import { param, type SearchParams } from "../../../../lib/auth/search-params";
import { titleMetadata } from "../../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/auth/confirm");
}

/**
 * Landing page for links in Supabase Auth emails (sign-up confirmation and password reset).
 * Supports the token_hash email template and the default PKCE `code` redirect. Nothing is
 * verified on page load; the token is used only when the person presses the button.
 */
export default async function ConfirmPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  return (
    <AuthPage kind="confirm">
      <ConfirmLinkForm params={{
        tokenHash: param(query, "token_hash", 512),
        type: param(query, "type", 32),
        code: param(query, "code", 512),
        next: param(query, "next", 200),
      }} />
    </AuthPage>
  );
}
