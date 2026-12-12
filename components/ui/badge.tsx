import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export type BadgeTone = "neutral" | "info" | "accent" | "success" | "danger" | "primary";

// Every pair below passes WCAG AA for text (see UI-01 token contrast).
const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-surface-container-high text-on-surface",
  info: "bg-primary-fixed text-on-primary-fixed-variant",
  accent: "bg-secondary-container text-on-secondary-container",
  success: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
  danger: "bg-error-container text-on-error-container",
  primary: "bg-primary-container text-on-primary",
};

/**
 * Small status or category label. Always include readable text; for statuses
 * (risk, review state, progress) also pass an icon so meaning never depends on colour.
 */
export function Badge({ tone = "neutral", icon, size = "md", className, children }: {
  tone?: BadgeTone;
  icon?: ReactNode;
  size?: "sm" | "md";
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn(
      "inline-flex max-w-full items-center gap-1.5 rounded-full font-label",
      // On the accent tone, small text stays at weight 600 so its 4.59:1 contrast reads clearly.
      size === "sm" ? "px-2.5 py-0.5 text-label-md" : "px-3 py-1 text-label-lg",
      toneClasses[tone],
      className,
    )}>
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span className="min-w-0">{children}</span>
    </span>
  );
}
