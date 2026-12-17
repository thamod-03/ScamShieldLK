import { DetectorResult } from "../../../../components/detector-result";
import { titleMetadata } from "../../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/detector/result");
}

export default async function DetectorResultPage({
  params,
}: {
  params: Promise<{ analysisId: string }>;
}) {
  const { analysisId } = await params;
  return <DetectorResult analysisId={analysisId} />;
}
