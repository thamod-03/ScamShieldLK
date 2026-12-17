import { ReportForm } from "../../../../components/radar/report-form";
import { titleMetadata } from "../../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/radar/report");
}

export default function ScamRadarReportRoute() {
  return <ReportForm />;
}
