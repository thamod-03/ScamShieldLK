import { ReportForm } from "../../../../../components/radar/report-form";

/** Mock ScamRadar report form: nothing is sent, uploaded or stored. */
export default function ScamRadarReportDemoRoute() {
  return <ReportForm mode="demo" />;
}
