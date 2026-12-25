import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  MAX_SAVED_ROUTINES,
  STORAGE_KEY,
  addEntry,
  findRoutine,
  loadSavedRoutines,
  removeEntry,
  storeSavedRoutines,
  type RoutineEntry,
} from "./saved-routines";

const entry = (createdAt: number): RoutineEntry => ({
  createdAt,
  language: "en",
  request: {
    age: 30,
    weight: 75,
    experience: "beginner",
    goal: "strength",
    gender: "male",
    daysPerWeek: 1,
    observations: "",
    language: "en",
  },
  routine: {
    title: `Plan ${createdAt}`,
    description: "Desc",
    days: [{ day: "Day 1", exercises: [{ name: "Squat", sets: "4", reps: "8-12" }] }],
  },
});

const storage = new Map<string, string>();

beforeEach(() => {
  storage.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("stored routines", () => {
  it("come back as they were saved, with or without answers", () => {
    const entries = [entry(2), { ...entry(1), request: null }];

    expect(storeSavedRoutines(entries)).toBe(true);
    expect(loadSavedRoutines()).toEqual(entries);
  });

  it("are none at first or when the stored text is broken", () => {
    expect(loadSavedRoutines()).toEqual([]);

    storage.set(STORAGE_KEY, "{not json");
    expect(loadSavedRoutines()).toEqual([]);

    storage.set(STORAGE_KEY, '{"an":"object"}');
    expect(loadSavedRoutines()).toEqual([]);
  });

  it("skip the entries that do not have the right format", () => {
    const wrongGoal = { ...entry(3), request: { ...entry(3).request, goal: "toString" } };
    storage.set(STORAGE_KEY, JSON.stringify([entry(1), { createdAt: 2 }, wrongGoal, null]));

    expect(loadSavedRoutines()).toEqual([entry(1)]);
  });

  it("report when the browser blocks the storage", () => {
    const blocked = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });

    expect(loadSavedRoutines()).toEqual([]);
    expect(storeSavedRoutines([entry(1)])).toBe(false);
  });
});

describe("addEntry", () => {
  it("keeps the newest first, also when an older one is put back", () => {
    const dates = (entries: RoutineEntry[]) => entries.map(({ createdAt }) => createdAt);

    expect(dates(addEntry([entry(3), entry(1)], entry(4)))).toEqual([4, 3, 1]);
    expect(dates(addEntry([entry(3), entry(1)], entry(2)))).toEqual([3, 2, 1]);
  });

  it("does not repeat a routine", () => {
    expect(addEntry([entry(1)], entry(1))).toHaveLength(1);
  });

  it("drops the oldest one over the limit", () => {
    const full = Array.from({ length: MAX_SAVED_ROUTINES }, (_, i) => entry(100 - i));
    const next = addEntry(full, entry(200));

    expect(next).toHaveLength(MAX_SAVED_ROUTINES);
    expect(next[0].createdAt).toBe(200);
    expect(next).not.toContainEqual(full[full.length - 1]);
  });
});

describe("removeEntry and findRoutine", () => {
  it("find routines by date and by content", () => {
    const entries = [entry(2), entry(1)];

    expect(removeEntry(entries, entry(2))).toEqual([entry(1)]);
    expect(findRoutine(entries, entry(1).routine)).toBe(entries[1]);
    expect(findRoutine(entries, entry(9).routine)).toBeUndefined();
  });
});
