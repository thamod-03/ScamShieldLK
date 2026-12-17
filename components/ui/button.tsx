import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Spinner } from "./spinner";

export type ButtonVariant = "primary" | "outline" | "soft" | "text" | "destructive" | "destructive-outline";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary-container text-on-primary hover:bg-primary",
  outline: "border border-primary-container bg-surface-container-lowest text-primary-container hover:bg-surface-container-low",
  soft: "bg-primary-fixed text-primary hover:bg-surface-container-high",
  text: "text-primary-container hover:underline underline-offset-4",
  destructive: "bg-error text-on-error hover:bg-on-error-container",
  "destructive-outline": "border border-error bg-surface-container-lowest text-error hover:bg-error-container",
};

// md and lg meet the 44px target-size rule. sm is for secondary controls inside dense
// layouts (chips, table rows) and must not be the only way to perform a primary action.
const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-label-md gap-1.5",
  md: "min-h-touch px-5 text-label-lg gap-2",
  lg: "min-h-12 px-6 text-label-lg gap-2",
};

export function buttonClasses({ variant = "primary", size = "md", fullWidth = false, className }: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return cn(
    // max-w-full + text-center: long Sinhala/Tamil labels wrap inside narrow screens instead of overflowing.
    "inline-flex max-w-full items-center justify-center rounded-lg text-center font-label transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
    variantClasses[variant],
    variant === "text" ? "min-h-touch px-1" : sizeClasses[size],
    fullWidth && "w-full",
    className,
  );
}

type ButtonOwnProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Decorative icon shown before the label; it is wrapped in aria-hidden. */
  icon?: ReactNode;
  /** Decorative icon shown after the label (e.g. an arrow); also aria-hidden. */
  trailingIcon?: ReactNode;
  /** Shows a spinner, disables the button and marks it busy. Keep the label meaningful. */
  loading?: boolean;
};

export function Button({ variant, size, fullWidth, icon, trailingIcon, loading = false, disabled, className, children, type = "button", ...props }:
  ButtonOwnProps & ComponentProps<"button">) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    >
      {loading ? <Spinner size={16} /> : icon && <span aria-hidden="true" className="inline-flex shrink-0">{icon}</span>}
      {children}
      {trailingIcon && <span aria-hidden="true" className="inline-flex shrink-0">{trailingIcon}</span>}
    </button>
  );
}

/** A navigation link styled as a button. Use Button for actions that do not navigate. */
export function LinkButton({ variant, size, fullWidth, icon, trailingIcon, className, children, ...props }:
  Omit<ButtonOwnProps, "loading"> & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClasses({ variant, size, fullWidth, className })} {...props}>
      {icon && <span aria-hidden="true" className="inline-flex shrink-0">{icon}</span>}
      {children}
      {trailingIcon && <span aria-hidden="true" className="inline-flex shrink-0">{trailingIcon}</span>}
    </Link>
  );
}
