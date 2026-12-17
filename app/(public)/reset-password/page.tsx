import { AuthPage } from "../../../components/auth/auth-page";
import { ResetPasswordForm } from "../../../components/auth/reset-password-form";
import { authConfigured } from "../../../lib/auth/search-params";
import { titleMetadata } from "../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/reset-password");
}

export default function ResetPasswordPage() {
  return (
    <AuthPage kind="reset">
      <ResetPasswordForm configured={authConfigured()} />
    </AuthPage>
  );
}
