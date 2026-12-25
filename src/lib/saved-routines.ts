import { isLanguage, type Language } from "./messages";
import { readPreference, writePreference } from "./preferences";
import {
  isRecord,
  isRoutine,
  isRoutineRequest,
  type Routine,
  type RoutineRequest,
} from "./routine";

export interface RoutineEntry {
  /** When it was generated or opened from a link. It also identifies the entry. */
  createdAt: number;
  language: Language;
  /** The answers it was generated from. Null when it came from a link. */
  request: RoutineRequest | null;
  routine: Routine;
}

export const MAX_SAVED_ROUTINES = 20;
export const STORAGE_KEY = "routines";

const isRoutineEntry = (value: unknown): value is RoutineEntry =>
  isRecord(value) &&
  typeof value.createdAt === "number" &&
  isLanguage(value.language) &&
  (value.request === null || isRoutineRequest(value.request)) &&
  isRoutine(value.routine);

/** The routines saved in this browser, newest first. */
export function loadSavedRoutines(): RoutineEntry[] {
  try {
    const data: unknown = JSON.parse(readPreference(STORAGE_KEY) ?? "[]");
    return Array.isArray(data) ? data.filter(isRoutineEntry) : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser did not store them. */
export const storeSavedRoutines = (entries: RoutineEntry[]): boolean =>
  writePreference(STORAGE_KEY, JSON.stringify(entries));

/** The saved copy of a routine that arrives in a link, if there is one. */
export const findRoutine = (entries: RoutineEntry[], routine: Routine): RoutineEntry | undefined => {
  const text = JSON.stringify(routine);
  return entries.find((entry) => JSON.stringify(entry.routine) === text);
};

/** Adds a routine in its place by date, and drops the oldest ones over the limit. */
export const addEntry = (entries: RoutineEntry[], entry: RoutineEntry): RoutineEntry[] =>
  [entry, ...removeEntry(entries, entry)]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, MAX_SAVED_ROUTINES);

export const removeEntry = (entries: RoutineEntry[], entry: RoutineEntry): RoutineEntry[] =>
  entries.filter(({ createdAt }) => createdAt !== entry.createdAt);
