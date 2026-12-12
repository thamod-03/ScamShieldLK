import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, LockKeyhole, ShieldAlert } from "lucide-react";
import { cn } from "../../lib/cn";

export type CalloutTone = "info" | "privacy" | "success" | "danger" | "restricted";

const toneClasses: Record<CalloutTone, { box: string; icon: string; Icon: typeof Info }> = {
  info: { box: "border-primary-fixed-dim bg-surface-container-low", icon: "text-primary-container", Icon: Info },
  privacy: { box: "border-primary-fixed-dim bg-surface-container-low", icon: "text-primary-container", Icon: LockKeyhole },
  success: { box: "border-tertiary-fixed-dim bg-tertiary-fixed/40", icon: "text-tertiary", Icon: CircleCheck },
  danger: { box: "border-error bg-error-container/60", icon: "text-on-error-container", Icon: CircleAlert },
  restricted: { box: "border-error bg-error-container/60", icon: "text-on-error-container", Icon: ShieldAlert },
};

/**
 * Static guidance panel (privacy notices, safety warnings, disclaimers).
 * For messages that appear in response to an action, use StatusMessage instead.
 */
export function Callout({ tone = "info", title, icon, className, children }: {
  tone?: CalloutTone;
  /** Bold lead sentence, e.g. "Never submit OTPs, passwords or PINs." */
  title?: ReactNode;
  /** Replaces the tone's default icon. */
  icon?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const { box, icon: iconClass, Icon } = toneClasses[tone];
  return (
    <div role="note" className={cn("flex gap-3 rounded-xl border p-4 md:p-5", box, className)}>
      <span className={cn("mt-0.5 shrink-0", iconClass)} aria-hidden="true">{icon ?? <Icon size={20} />}</span>
      <div className="min-w-0 text-body-md text-on-surface">
        {title && <p className="m-0 font-semibold">{title}</p>}
        {children && <div className={cn("text-on-surface-variant", title && "mt-1")}>{children}</div>}
      </div>
    </div>
  );
}
