import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";

/** Props a Field passes to its control so label, hint and error stay connected. */
export type FieldControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
};

/**
 * Label + control + hint + error. The control is rendered by the children function:
 *   <Field id="district" label="District" hint="Approximate only">{(props) => <Select {...props}>…</Select>}</Field>
 */
export function Field({ id, label, hint, error, required, optionalLabel, labelAction, className, children }: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  /** Text shown after optional fields' labels, e.g. "(optional)" in the current locale. */
  optionalLabel?: ReactNode;
  /** Small link beside the label, e.g. "Try safe example". */
  labelAction?: ReactNode;
  className?: string;
  children: (props: FieldControlProps) => ReactNode;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={id} className="font-label text-label-lg text-on-surface">
          {label}
          {required && <span className="text-error" aria-hidden="true"> *</span>}
          {!required && optionalLabel && <span className="font-normal text-on-surface-variant"> {optionalLabel}</span>}
        </label>
        {labelAction}
      </div>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined, required })}
      {hint && <p id={hintId} className="m-0 text-body-md text-on-surface-variant">{hint}</p>}
      {error && <p id={errorId} className="m-0 text-body-md text-error">{error}</p>}
    </div>
  );
}

// Control borders use `outline` (4.51:1 on white) because WCAG 1.4.11 needs 3:1 for input boundaries.
const controlClasses = cn(
  "w-full rounded-lg border border-outline bg-surface-container-lowest px-3.5 text-body-lg text-on-surface",
  "placeholder:text-on-surface-variant/80 disabled:cursor-not-allowed disabled:bg-surface-container-low disabled:opacity-70",
  "aria-invalid:border-error aria-invalid:border-2",
);

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlClasses, "min-h-touch py-2", className)} {...props} />;
}

export function Textarea({ className, rows = 5, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(controlClasses, "resize-y py-3", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={cn(controlClasses, "min-h-touch cursor-pointer appearance-none py-2 pr-10", className)} {...props}>
        {children}
      </select>
      <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-on-surface-variant" />
    </div>
  );
}

/** Checkbox with label and optional description (consents, acknowledgements). */
export function Checkbox({ label, description, className, id, ...props }: Omit<ComponentProps<"input">, "type"> & {
  id: string;
  label: ReactNode;
  description?: ReactNode;
}) {
  const descriptionId = description ? `${id}-description` : undefined;
  return (
    <div className={cn("flex items-start gap-3", className)}>
      {/* 20px box inside a 44px tall row keeps the hit area large via the label. */}
      <input
        id={id}
        type="checkbox"
        aria-describedby={descriptionId}
        className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary-container disabled:cursor-not-allowed"
        {...props}
      />
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-body-lg text-on-surface">{label}</label>
        {description && <p id={descriptionId} className="mt-0.5 mb-0 text-body-md text-on-surface-variant">{description}</p>}
      </div>
    </div>
  );
}

/** Bordered, full-row checkbox for answer choices (Academy warning-sign activities). */
export function CheckboxCard({ label, description, className, ...props }: Omit<ComponentProps<"input">, "type"> & {
  label: ReactNode;
  description?: ReactNode;
}) {
  return (
    <label className={cn(
      "flex min-h-touch cursor-pointer items-start gap-3 rounded-xl border border-outline bg-surface-container-lowest p-4 transition-colors hover:bg-surface-container-low",
      "has-checked:border-2 has-checked:border-primary-container has-checked:bg-surface-container-low",
      "has-disabled:cursor-not-allowed has-disabled:opacity-70",
      "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-container",
      className,
    )}>
      <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary-container" {...props} />
      <span className="min-w-0">
        <span className="block text-body-lg font-medium text-on-surface">{label}</span>
        {description && <span className="mt-0.5 block text-body-md text-on-surface-variant">{description}</span>}
      </span>
    </label>
  );
}
