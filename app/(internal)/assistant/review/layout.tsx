import { titleMetadata } from "../../../../lib/i18n/page-metadata";

// The review page is a client component, so its title is set here.
export function generateMetadata() {
  return titleMetadata("/assistant/review");
}

export default function AssistantReviewLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
