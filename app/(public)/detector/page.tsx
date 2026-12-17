import { DetectorTool } from "../../../components/detector-tool";
import { titleMetadata } from "../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/detector");
}

export default function DetectorPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <DetectorTool />
    </main>
  );
}
