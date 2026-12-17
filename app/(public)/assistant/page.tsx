import { AssistantWorkspace } from "../../../components/assistant/assistant-workspace";
import { titleMetadata } from "../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/assistant");
}

export default function AssistantPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <AssistantWorkspace />
    </main>
  );
}
