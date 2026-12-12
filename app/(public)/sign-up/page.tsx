import { AuthPage } from "../../../components/auth/auth-page";
import { SignUpForm } from "../../../components/auth/sign-up-form";
import { authConfigured } from "../../../lib/auth/search-params";

export default function SignUpPage() {
  return (
    <AuthPage kind="sign-up">
      <SignUpForm configured={authConfigured()} />
    </AuthPage>
  );
}
