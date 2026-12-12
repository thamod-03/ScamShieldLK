import { AuthPage } from "../../../components/auth/auth-page";
import { SignInForm } from "../../../components/auth/sign-in-form";
import { authConfigured, param, type SearchParams } from "../../../lib/auth/search-params";

export default async function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  return (
    <AuthPage kind="sign-in">
      <SignInForm configured={authConfigured()} verified={param(query, "verified") === "1"} linkInvalid={param(query, "link") === "invalid"} />
    </AuthPage>
  );
}
