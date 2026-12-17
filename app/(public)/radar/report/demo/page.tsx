import { ReportForm } from "../../../../../components/radar/report-form";
import { titleMetadata } from "../../../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/radar/report/demo");
}

/** Mock ScamRadar report form: nothing is sent, uploaded or stored. */
export default function ScamRadarReportDemoRoute() {
  return <ReportForm mode="demo" />;
}
