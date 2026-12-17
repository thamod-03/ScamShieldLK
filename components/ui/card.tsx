import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "../../lib/cn";

export type CardTone = "default" | "muted" | "info" | "success" | "danger" | "restricted";

// Card borders use outline-variant, which is decorative only (1.70:1). Content inside
// a card must not rely on the border to be understood.
const toneClasses: Record<CardTone, string> = {
  default: "border-outline-variant bg-surface-container-lowest",
  muted: "border-outline-variant bg-surface-container-low",
  info: "border-primary-fixed-dim bg-surface-container-low",
  success: "border-tertiary-fixed-dim bg-surface-container-lowest",
  danger: "border-error bg-surface-container-lowest",
  restricted: "border-error bg-error-container/40",
};

type CardProps<T extends ElementType> = {
  as?: T;
  tone?: CardTone;
  padding?: "none" | "sm" | "md" | "lg";
  className?: string;
  children?: ReactNode;
} & Omit<ComponentProps<T>, "as" | "className" | "children">;

const paddingClasses = { none: "", sm: "p-4", md: "p-5 md:p-6", lg: "p-6 md:p-8" } as const;

/** Rounded container. Defaults to a <div>; pass `as="section"` or `as="article"` for landmarks and list items. */
export function Card<T extends ElementType = "div">({ as, tone = "default", padding = "md", className, children, ...props }: CardProps<T>) {
  const Component: ElementType = as ?? "div";
  return (
    <Component className={cn("rounded-xl border", toneClasses[tone], paddingClasses[padding], className)} {...props}>
      {children}
    </Component>
  );
}

/** Card section heading row with an optional trailing element (count, badge, link). */
export function CardHeader({ title, description, icon, trailing, headingLevel = 2, id, className }: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  trailing?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  id?: string;
  className?: string;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div className={cn("mb-4 flex flex-wrap items-start justify-between gap-3", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && <span className="mt-0.5 shrink-0 text-primary-container" aria-hidden="true">{icon}</span>}
        <div className="min-w-0">
          <Heading id={id} className="m-0 text-headline-sm text-on-surface">{title}</Heading>
          {description && <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{description}</p>}
        </div>
      </div>
      {trailing && <div className="max-w-full shrink-0">{trailing}</div>}
    </div>
  );
}
