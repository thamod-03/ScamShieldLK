"use client";

import { useSyncExternalStore } from "react";

/** Lesson text-size preference (A- / A / A+), kept on this device only. Holds no personal data. */
export const LESSON_TEXT_SIZE_KEY = "scamshield-lesson-text-size";
export type LessonTextSize = "sm" | "md" | "lg";

const SIZES: LessonTextSize[] = ["sm", "md", "lg"];
const listeners = new Set<() => void>();
// Fallback when storage is blocked, so the choice still applies on this page.
let memory: LessonTextSize = "md";

function read(): LessonTextSize {
  try {
    const value = window.localStorage.getItem(LESSON_TEXT_SIZE_KEY);
    return SIZES.includes(value as LessonTextSize) ? (value as LessonTextSize) : "md";
  } catch {
    return memory;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LESSON_TEXT_SIZE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useLessonTextSize(): LessonTextSize {
  return useSyncExternalStore(subscribe, read, () => "md");
}

export function setLessonTextSize(size: LessonTextSize) {
  memory = size;
  try {
    if (size === "md") window.localStorage.removeItem(LESSON_TEXT_SIZE_KEY);
    else window.localStorage.setItem(LESSON_TEXT_SIZE_KEY, size);
  } catch {
    // Storage blocked: the in-memory value applies until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}
