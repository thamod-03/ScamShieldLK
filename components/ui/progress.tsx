import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

/**
 * Native <progress> styled with tokens. No inline style attributes, which the
 * Content Security Policy blocks. The visible label/value text is the primary
 * information; the bar is a visual aid.
 */
export function ProgressBar({ id, value, max = 100, label, valueText, hideLabel = false, className }: {
  /** Unique id; the bar is named by its visible label through aria-labelledby. */
  id: string;
  value: number;
  max?: number;
  /** e.g. "Lesson progress" */
  label: ReactNode;
  /** Visible value, e.g. "35% complete" or "3 of 6 lessons". */
  valueText?: ReactNode;
  hideLabel?: boolean;
  className?: string;
}) {
  const clamped = Math.min(Math.max(value, 0), max);
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className={cn("flex items-baseline justify-between gap-3 font-label text-label-md", hideLabel && "sr-only")}>
        <span id={`${id}-label`} className="text-on-surface">{label}</span>
        {valueText && <span id={`${id}-value`} className="text-primary-container">{valueText}</span>}
      </div>
      <progress
        id={id}
        value={clamped}
        max={max}
        aria-labelledby={`${id}-label`}
        aria-describedby={valueText ? `${id}-value` : undefined}
        className={cn(
          "h-2 w-full appearance-none overflow-hidden rounded-full bg-surface-container-high",
          "[&::-webkit-progress-bar]:bg-surface-container-high [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary-container",
          "[&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary-container",
        )}
      />
    </div>
  );
}

/**
 * Circular score (quiz completion). The SVG is decorative; the percentage and
 * the summary line are real text, so the score is available without the graphic.
 */
export function ScoreRing({ value, max, percentLabel, summary, detail, className }: {
  value: number;
  max: number;
  /** Visible centre text, e.g. "80%". Format it for the current locale. */
  percentLabel: ReactNode;
  /** e.g. "4 out of 5 indicators spotted" */
  summary: ReactNode;
  detail?: ReactNode;
  className?: string;
}) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const fraction = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  return (
    <div className={cn("flex flex-col items-center gap-3 text-center", className)}>
      <div className="relative size-36">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="10" className="stroke-surface-container-high" />
          <circle
            cx="60" cy="60" r={radius} fill="none" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - fraction)}
            className="stroke-primary-container"
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center font-headline text-headline-lg text-on-surface">{percentLabel}</span>
      </div>
      <p className="m-0 text-title-lg text-on-surface">{summary}</p>
      {detail && <p className="m-0 text-body-md text-on-surface-variant">{detail}</p>}
    </div>
  );
}
