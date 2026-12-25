import { useEffect, useState } from "react";
import {
  STORAGE_KEY,
  addEntry,
  loadSavedRoutines,
  removeEntry,
  storeSavedRoutines,
  type RoutineEntry,
} from "../lib/saved-routines";

/** The routines saved in this browser, in sync with its other tabs. */
export function useSavedRoutines() {
  const [routines, setRoutines] = useState<RoutineEntry[]>(loadSavedRoutines);

  useEffect(() => {
    const syncTabs = (event: StorageEvent) => {
      // The key is null when another tab clears the whole storage.
      if (event.key === STORAGE_KEY || event.key === null) setRoutines(loadSavedRoutines());
    };
    window.addEventListener("storage", syncTabs);
    return () => window.removeEventListener("storage", syncTabs);
  }, []);

  // Starts from what is stored now, so as not to undo a change made in another tab.
  const update = (change: (entries: RoutineEntry[]) => RoutineEntry[]): boolean => {
    const next = change(loadSavedRoutines());
    const stored = storeSavedRoutines(next);
    if (stored) setRoutines(next);
    return stored;
  };

  return {
    routines,
    /** Returns false when the browser could not save it. */
    save: (entry: RoutineEntry) => update((entries) => addEntry(entries, entry)),
    remove: (entry: RoutineEntry) => update((entries) => removeEntry(entries, entry)),
  };
}
