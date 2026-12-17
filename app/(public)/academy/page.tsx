import { AcademyWorkspace } from "../../../components/academy-workspace";
import { titleMetadata } from "../../../lib/i18n/page-metadata";

export function generateMetadata() {
  return titleMetadata("/academy");
}

export default function AcademyPage() {
  return <AcademyWorkspace initialScreen="catalog" />;
}
