import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export type ToggleOption<T extends string> = { value: T; label: ReactNode; icon?: ReactNode; disabled?: boolean };

const variantClasses = {
  // Academy category filters: rounded pills.
  chip: {
    list: "flex flex-wrap gap-2",
    option: "min-h-touch rounded-full border border-outline px-4 text-label-lg text-on-surface hover:bg-surface-container-low",
    checked: "has-checked:border-primary-container has-checked:bg-primary-container has-checked:text-on-primary",
  },
  // Report form "Where encountered": grid of tiles.
  tile: {
    list: "grid grid-cols-2 gap-2 sm:grid-cols-4",
    option: "min-h-touch rounded-lg border border-outline bg-surface-container-lowest px-3 text-center text-label-lg text-on-surface hover:bg-surface-container-low",
    checked: "has-checked:border-primary-container has-checked:bg-primary-fixed has-checked:text-primary",
  },
} as const;

/**
 * Single-choice group built on native radio inputs inside a fieldset, so arrow-key
 * navigation, form submission and screen-reader semantics come from the browser.
 * Selected state is shown by fill and a check-style weight change, not colour alone.
 */
export function ToggleGroup<T extends string>({ name, legend, hideLegend = false, options, value, defaultValue, onChange, required, variant = "chip", error, className }: {
  name: string;
  legend: ReactNode;
  hideLegend?: boolean;
  options: ToggleOption<T>[];
  /** Controlled value. Omit with defaultValue for an uncontrolled form field. */
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  required?: boolean;
  variant?: keyof typeof variantClasses;
  error?: ReactNode;
  className?: string;
}) {
  const styles = variantClasses[variant];
  const errorId = error ? `${name}-error` : undefined;
  return (
    <fieldset className={cn("m-0 min-w-0 border-0 p-0", className)} aria-describedby={errorId}>
      <legend className={cn(hideLegend ? "sr-only" : "mb-2 font-label text-label-lg text-on-surface")}>
        {legend}{required && !hideLegend && <span className="text-error" aria-hidden="true"> *</span>}
      </legend>
      <div className={styles.list}>
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center gap-2 font-label transition-colors",
              "has-checked:font-semibold has-disabled:cursor-not-allowed has-disabled:opacity-60",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-container",
              styles.option,
              styles.checked,
            )}
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={option.value}
              disabled={option.disabled}
              required={required}
              {...(value !== undefined
                ? { checked: value === option.value, onChange: () => onChange?.(option.value) }
                : { defaultChecked: defaultValue === option.value, onChange: () => onChange?.(option.value) })}
            />
            {option.icon && <span aria-hidden="true">{option.icon}</span>}
            {option.label}
          </label>
        ))}
      </div>
      {error && <p id={errorId} className="mt-2 mb-0 text-body-md text-error">{error}</p>}
    </fieldset>
  );
}
