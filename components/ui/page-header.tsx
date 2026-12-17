import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "../../lib/cn";

/** Pill above a page heading, e.g. "Free & private check". */
export function Eyebrow({ icon, className, children }: { icon?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-full bg-secondary-container/60 px-3 py-1 font-label text-label-md text-on-secondary-fixed-variant",
      className,
    )}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

/** The page's single h1 with optional eyebrow pill, intro and trailing actions (e.g. "Report a suspicious pattern"). */
export function PageHeader({ eyebrow, eyebrowIcon, title, intro, actions, align = "start", id, className }: {
  eyebrow?: ReactNode;
  eyebrowIcon?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  align?: "start" | "center";
  /** Id for the h1, so a landmark can use aria-labelledby. */
  id?: string;
  className?: string;
}) {
  const centered = align === "center";
  return (
    <header className={cn("mb-6 flex flex-wrap gap-4 md:mb-8", centered ? "flex-col items-center text-center" : "items-end justify-between", className)}>
      <div className={cn("min-w-0", centered ? "max-w-3xl" : "max-w-3xl grow basis-80")}>
        {eyebrow && <Eyebrow icon={eyebrowIcon} className="mb-3">{eyebrow}</Eyebrow>}
        {/* A long Sinhala/Tamil word may be wider than a 360px screen; let it break rather than overflow. */}
        <h1 id={id} className="m-0 text-display-lg-mobile text-on-surface [overflow-wrap:break-word] md:text-display-lg">{title}</h1>
        {intro && <p className="mt-3 mb-0 text-body-lg text-on-surface-variant">{intro}</p>}
      </div>
      {actions && <div className="flex max-w-full shrink-0 flex-wrap gap-3">{actions}</div>}
    </header>
  );
}

/** "← Back to …" navigation link shown above a page header. */
export function BackLink({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("mb-4 inline-flex min-h-touch items-center gap-2 font-label text-label-lg text-primary-container hover:underline underline-offset-4", className)}
      {...props}
    >
      <ArrowLeft size={16} aria-hidden="true" />
      {children}
    </Link>
  );
}
