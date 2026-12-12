"use client";

import { useState, type DragEvent, type ReactNode } from "react";
import { FileUp, X } from "lucide-react";
import { cn } from "../../lib/cn";

/**
 * Single-file picker with drag and drop. The visible area is a <label> for a visually
 * hidden file input, so it works by keyboard (Tab, then Enter/Space) and with screen
 * readers. Validation (type, size, content checks) stays with the caller and the API.
 */
export function FileDrop({ id, accept, chooseLabel, dropLabel, hint, selectedName, removeLabel, onFile, disabled, error, className }: {
  id: string;
  accept: string;
  /** e.g. "Choose a file" */
  chooseLabel: ReactNode;
  /** e.g. "or drag and drop" */
  dropLabel?: ReactNode;
  /** Limits and redaction guidance, e.g. "PNG, JPG or WEBP up to 5 MB. Blur personal details first." */
  hint?: ReactNode;
  /** Name of the currently selected file, if any. */
  selectedName?: string | null;
  /** Accessible label for the clear button, e.g. "Remove selected image". */
  removeLabel: string;
  onFile: (file: File | null) => void;
  disabled?: boolean;
  error?: ReactNode;
  className?: string;
}) {
  const [dragging, setDragging] = useState(false);
  // Remounting the input clears its value, so re-choosing the same file fires a change event.
  const [inputKey, setInputKey] = useState(0);

  function clear() {
    setInputKey((key) => key + 1);
    onFile(null);
  }
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files[0];
    if (file) onFile(file);
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <label
        htmlFor={id}
        onDragOver={(event) => { event.preventDefault(); if (!disabled) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-outline bg-surface-container-low px-4 py-6 text-center transition-colors",
          "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-container",
          dragging && "border-primary-container bg-primary-fixed/50",
          disabled && "cursor-not-allowed opacity-60",
          error && "border-error",
        )}
      >
        <span className="grid size-10 place-items-center rounded-full bg-surface-container-lowest text-primary-container" aria-hidden="true"><FileUp aria-hidden="true" size={20} /></span>
        <span className="text-body-md text-on-surface">
          <span className="font-semibold text-primary-container">{chooseLabel}</span>{dropLabel && <> {dropLabel}</>}
        </span>
        {hint && <span id={hintId} className="max-w-md text-body-md text-on-surface-variant">{hint}</span>}
        <input
          key={inputKey}
          id={id}
          type="file"
          accept={accept}
          disabled={disabled}
          aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
          aria-invalid={error ? true : undefined}
          className="sr-only"
          onChange={(event) => onFile(event.target.files?.[0] ?? null)}
        />
      </label>
      {selectedName && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface">
          <span className="min-w-0 truncate">{selectedName}</span>
          <button type="button" onClick={clear} disabled={disabled} aria-label={removeLabel}
            className="grid min-h-touch min-w-touch place-items-center rounded-md text-on-surface-variant hover:bg-surface-container-low">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}
      {error && <p id={errorId} className="m-0 text-body-md text-error">{error}</p>}
    </div>
  );
}
