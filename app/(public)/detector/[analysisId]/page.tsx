import { DetectorResult } from "../../../../components/detector-result";

export default async function DetectorResultPage({
  params,
}: {
  params: Promise<{ analysisId: string }>;
}) {
  const { analysisId } = await params;
  return <DetectorResult analysisId={analysisId} />;
}
