import { AuthPage } from "../../../components/auth/auth-page";
import { ResetPasswordForm } from "../../../components/auth/reset-password-form";
import { authConfigured } from "../../../lib/auth/search-params";

export default function ResetPasswordPage() {
  return (
    <AuthPage kind="reset">
      <ResetPasswordForm configured={authConfigured()} />
    </AuthPage>
  );
}
