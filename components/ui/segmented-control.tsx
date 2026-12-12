import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

/**
 * Compact group of mutually exclusive buttons that take effect immediately (language
 * switcher, text size). Uses aria-pressed buttons; for form values use ToggleGroup.
 */
export function SegmentedControl<T extends string>({ label, options, value, onChange, size = "md", className }: {
  /** Accessible group name, e.g. "Language". */
  label: string;
  options: { value: T; label: ReactNode; ariaLabel?: string; lang?: string }[];
  value: T;
  onChange: (value: T) => void;
  /** sm is for header controls that sit beside a 44px button; md meets the 44px target. */
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex items-center gap-0.5 rounded-lg border border-outline-variant bg-surface-container-low p-0.5", className)}>
      {options.map((option) => {
        const pressed = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            aria-label={option.ariaLabel}
            lang={option.lang}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-md font-label transition-colors",
              size === "sm" ? "min-h-touch min-w-touch px-2.5 text-label-md" : "min-h-touch min-w-touch px-3 text-label-lg",
              pressed ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
