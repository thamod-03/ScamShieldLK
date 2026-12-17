import { ModerationWorkspace } from "../../../components/moderation/moderation-workspace";
import { titleMetadata } from "../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/moderation");
}

export default function ModerationPage() {
  return <ModerationWorkspace />;
}
