import Link from "next/link";
import { Shield } from "lucide-react";

/** ScamShield LK logo link used by the public and internal headers. The visible name is the link's accessible name. */
export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex min-h-touch shrink-0 items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-lg bg-primary-container text-on-primary" aria-hidden="true">
        <Shield aria-hidden="true" size={20} fill="currentColor" strokeWidth={1.5} />
      </span>
      <span className="font-headline text-headline-sm font-bold whitespace-nowrap text-primary">ScamShield LK</span>
    </Link>
  );
}
