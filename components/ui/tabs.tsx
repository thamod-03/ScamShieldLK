"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../../lib/cn";

export type TabItem<T extends string> = { id: T; label: ReactNode; icon?: ReactNode; disabled?: boolean };

const tabId = (idBase: string, id: string) => `${idBase}-tab-${id}`;
const panelId = (idBase: string, id: string) => `${idBase}-panel-${id}`;

const variantClasses = {
  // Detector input and moderator queue: filled selected tab.
  filled: {
    list: "flex flex-wrap gap-2",
    tab: "rounded-lg bg-surface-container-low px-4 text-on-surface-variant hover:bg-surface-container",
    selected: "bg-primary-container text-on-primary hover:bg-primary-container",
  },
  // Home checker: soft selected tab.
  soft: {
    list: "flex flex-wrap gap-2 border-b border-outline-variant pb-3",
    tab: "rounded-lg px-4 text-on-surface-variant hover:bg-surface-container-low",
    selected: "bg-primary-fixed text-primary",
  },
  // Sign-in style: segmented track.
  segmented: {
    list: "grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-surface-container-low p-1",
    tab: "rounded-lg px-4 text-on-surface-variant hover:text-on-surface",
    selected: "bg-surface-container-lowest text-primary shadow-sm",
  },
} as const;

/**
 * ARIA tabs (tablist/tab) with roving tabindex: Arrow keys move between tabs, Home/End
 * jump to the ends, and selection follows focus. Render each panel with <TabPanel>
 * using the same idBase.
 */
export function Tabs<T extends string>({ idBase, label, items, value, onChange, variant = "filled", className }: {
  idBase: string;
  /** Accessible name for the tab list, e.g. "What do you want to check?" */
  label: string;
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  variant?: keyof typeof variantClasses;
  className?: string;
}) {
  const refs = useRef(new Map<T, HTMLButtonElement>());
  const styles = variantClasses[variant];
  const enabled = items.filter((item) => !item.disabled);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = enabled.findIndex((item) => item.id === value);
    let next: TabItem<T> | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = enabled[(index + 1) % enabled.length];
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = enabled[(index - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled[enabled.length - 1];
    if (!next) return;
    event.preventDefault();
    onChange(next.id);
    refs.current.get(next.id)?.focus();
  }

  return (
    <div role="tablist" aria-label={label} className={cn(styles.list, className)}>
      {items.map((item) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(node) => { if (node) refs.current.set(item.id, node); else refs.current.delete(item.id); }}
            type="button"
            role="tab"
            id={tabId(idBase, item.id)}
            aria-selected={selected}
            aria-controls={panelId(idBase, item.id)}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => onChange(item.id)}
            onKeyDown={onKeyDown}
            className={cn(
              "inline-flex min-h-touch items-center justify-center gap-2 font-label text-label-lg transition-colors disabled:opacity-60",
              styles.tab,
              selected && styles.selected,
            )}
          >
            {item.icon && <span aria-hidden="true">{item.icon}</span>}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

/** Panel for one tab. Inactive panels stay mounted but hidden so form state survives tab switches. */
export function TabPanel({ idBase, id, value, className, children }: {
  idBase: string;
  id: string;
  value: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="tabpanel" id={panelId(idBase, id)} aria-labelledby={tabId(idBase, id)} hidden={id !== value} tabIndex={0} className={className}>
      {children}
    </div>
  );
}
