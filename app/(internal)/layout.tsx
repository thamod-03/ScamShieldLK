import type { Metadata } from "next";
import { InternalHeader } from "../../components/layout/internal-header";

// Moderator and source-review tools: no public navigation and never indexed.
// Authorization is enforced by FastAPI and database role checks, not by this layout.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function InternalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <InternalHeader />
      <div className="flex-1">{children}</div>
    </div>
  );
}
