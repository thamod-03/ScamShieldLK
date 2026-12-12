"use client";

import { useSyncExternalStore } from "react";

/**
 * Anonymous Scam Academy progress kept on this device only (decision D3).
 * Stores lesson completion markers and the last opened lesson ID. Never quiz answers,
 * scores, account IDs or anything typed by the user. Cleared by the user from the catalogue.
 */
export const ACADEMY_PROGRESS_KEY = "scamshield-academy-progress";

export type LocalAcademyProgress = {
  completed: readonly string[];
  lastLessonId: string | null;
};

const EMPTY: LocalAcademyProgress = { completed: [], lastLessonId: null };
const LESSON_ID = /^[a-z0-9-]{1,64}$/;
const MAX_ENTRIES = 50;
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cached: LocalAcademyProgress = EMPTY;

function parse(raw: string | null): LocalAcademyProgress {
  if (!raw) return EMPTY;
  try {
    const value = JSON.parse(raw) as { v?: unknown; completed?: unknown; lastLessonId?: unknown };
    if (value.v !== 1) return EMPTY;
    const completed = Array.isArray(value.completed)
      ? [...new Set(value.completed.filter((id): id is string => typeof id === "string" && LESSON_ID.test(id)))].slice(0, MAX_ENTRIES)
      : [];
    const lastLessonId = typeof value.lastLessonId === "string" && LESSON_ID.test(value.lastLessonId) ? value.lastLessonId : null;
    return { completed, lastLessonId };
  } catch {
    return EMPTY;
  }
}

function read(): LocalAcademyProgress {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(ACADEMY_PROGRESS_KEY);
  } catch {
    // Storage blocked (private mode or policy): behave as if nothing is saved.
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}

function write(next: LocalAcademyProgress | null) {
  try {
    if (next) window.localStorage.setItem(ACADEMY_PROGRESS_KEY, JSON.stringify({ v: 1, ...next }));
    else window.localStorage.removeItem(ACADEMY_PROGRESS_KEY);
  } catch {
    // Storage blocked: progress simply is not remembered.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === ACADEMY_PROGRESS_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Device progress; empty during server render and before hydration. */
export function useLocalAcademyProgress(): LocalAcademyProgress {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function markLessonOpened(id: string) {
  if (!LESSON_ID.test(id)) return;
  const current = read();
  if (current.lastLessonId === id) return;
  write({ ...current, lastLessonId: id });
}

export function markLessonCompleted(id: string) {
  if (!LESSON_ID.test(id)) return;
  const current = read();
  if (current.completed.includes(id)) return;
  write({ ...current, completed: [...current.completed, id].slice(-MAX_ENTRIES) });
}

export function clearLocalAcademyProgress() {
  write(null);
}
