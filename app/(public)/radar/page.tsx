import { RadarPage } from "../../../components/radar/radar-page";
import { titleMetadata } from "../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/radar");
}

export default function ScamRadarRoute() {
  return <RadarPage />;
}
