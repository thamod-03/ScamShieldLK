import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";

/** Expandable section using native <details>/<summary> (e.g. "Why this result?"). Keyboard and screen-reader support are built in. */
export function Accordion({ summary, icon, defaultOpen = false, className, children }: {
  summary: ReactNode;
  icon?: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <details open={defaultOpen} className={cn("group rounded-xl border border-outline-variant bg-surface-container-low", className)}>
      <summary className="flex min-h-touch cursor-pointer list-none items-center gap-3 px-5 py-3 font-label text-label-lg text-on-surface [&::-webkit-details-marker]:hidden">
        {icon && <span className="text-primary-container" aria-hidden="true">{icon}</span>}
        <span className="flex-1">{summary}</span>
        <ChevronDown size={18} aria-hidden="true" className="text-on-surface-variant transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="border-t border-outline-variant px-5 py-4 text-body-md text-on-surface-variant">{children}</div>
    </details>
  );
}

/** Placeholder for lists with no items or features that are unavailable. Keep the message honest and give a next step. */
export function EmptyState({ icon, title, titleAs = "p", action, className, children }: {
  icon?: ReactNode;
  title: ReactNode;
  /** Render the title as a heading when the empty state is the page's main content. */
  titleAs?: "p" | "h1" | "h2" | "h3";
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const Title = titleAs;
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-10 text-center", className)}>
      {icon && <span className="grid size-12 place-items-center rounded-full bg-surface-container-low text-primary-container" aria-hidden="true">{icon}</span>}
      <Title className="m-0 text-title-lg text-on-surface">{title}</Title>
      {children && <div className="max-w-md text-body-md text-on-surface-variant">{children}</div>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export type TimelineItem = {
  id: string;
  /** ISO timestamp for the <time> element. */
  dateTime: string;
  /** Formatted, locale-aware time shown to the user. */
  time: ReactNode;
  title: ReactNode;
  detail?: ReactNode;
};

/** Ordered event history (moderator audit trail). */
export function Timeline({ items, label, className }: { items: TimelineItem[]; label: string; className?: string }) {
  return (
    <ol aria-label={label} className={cn("m-0 grid list-none gap-4 border-l-2 border-outline-variant p-0 pl-5", className)}>
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span className="absolute top-1.5 -left-6.75 size-3 rounded-full border-2 border-surface-container-lowest bg-primary-container" aria-hidden="true" />
          <p className="m-0 text-label-lg font-label text-on-surface">
            <time dateTime={item.dateTime}>{item.time}</time> — {item.title}
          </p>
          {item.detail && <p className="mt-0.5 mb-0 text-body-md text-on-surface-variant">{item.detail}</p>}
        </li>
      ))}
    </ol>
  );
}
