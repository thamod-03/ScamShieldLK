import { AuthPage } from "../../../components/auth/auth-page";
import { SignUpForm } from "../../../components/auth/sign-up-form";
import { authConfigured } from "../../../lib/auth/search-params";
import { titleMetadata } from "../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/sign-up");
}

export default function SignUpPage() {
  return (
    <AuthPage kind="sign-up">
      <SignUpForm configured={authConfigured()} />
    </AuthPage>
  );
}
