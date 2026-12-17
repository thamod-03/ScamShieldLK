import { AccountSettings } from "../../../components/auth/account-settings";
import { titleMetadata } from "../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/account");
}

export default function AccountPage() {
  return <AccountSettings />;
}
