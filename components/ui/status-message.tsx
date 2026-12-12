import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { cn } from "../../lib/cn";
import { Spinner } from "./spinner";

export type StatusState = "loading" | "info" | "success" | "error";

const stateClasses: Record<StatusState, string> = {
  loading: "border-primary-fixed-dim bg-surface-container-low text-on-surface",
  info: "border-primary-fixed-dim bg-surface-container-low text-on-surface",
  success: "border-tertiary-fixed-dim bg-tertiary-fixed/50 text-on-tertiary-fixed",
  error: "border-error bg-error-container text-on-error-container",
};

/**
 * Feedback for an asynchronous action. Errors are announced assertively (role="alert");
 * loading, info and success politely (role="status"). Render the element before its
 * content changes so screen readers pick up the update.
 */
export function StatusMessage({ state, action, className, children }: {
  state: StatusState;
  /** Optional recovery control, e.g. a "Try again" Button. */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const icon = state === "loading" ? <Spinner size={18} />
    : state === "error" ? <CircleAlert size={18} aria-hidden="true" />
    : state === "success" ? <CircleCheck size={18} aria-hidden="true" />
    : <Info size={18} aria-hidden="true" />;
  return (
    <div
      role={state === "error" ? "alert" : "status"}
      className={cn("flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3 text-body-md", stateClasses[state], className)}
    >
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
