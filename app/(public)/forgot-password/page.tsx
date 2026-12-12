import { AuthPage } from "../../../components/auth/auth-page";
import { ForgotPasswordForm } from "../../../components/auth/forgot-password-form";
import { authConfigured, param, type SearchParams } from "../../../lib/auth/search-params";

export default async function ForgotPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  return (
    <AuthPage kind="forgot">
      <ForgotPasswordForm configured={authConfigured()} linkInvalid={param(query, "link") === "invalid"} />
    </AuthPage>
  );
}
