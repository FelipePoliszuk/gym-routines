import { afterEach, describe, expect, it, vi } from "vitest";
import { MESSAGES } from "./messages";
import {
  describeSetsAndReps,
  isRoutine,
  requestRoutine,
  routineToText,
  splitDayLabel,
  summarizeRequest,
  type RoutineRequest,
} from "./routine";

const request: RoutineRequest = {
  age: 30,
  weight: 75,
  experience: "beginner",
  goal: "strength",
  gender: "male",
  daysPerWeek: 3,
  observations: "",
  language: "en",
};

const routine = {
  title: "Plan",
  description: "Desc",
  days: [{ day: "Day 1", exercises: [{ name: "Squat", sets: "4", reps: "8-12" }] }],
};

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isRoutine", () => {
  it("accepts a complete routine", () => {
    expect(isRoutine(routine)).toBe(true);
  });

  it.each([
    ["null", null],
    ["a routine without days", { title: "T", description: "D" }],
    ["a routine with an empty days list", { ...routine, days: [] }],
    [
      "an exercise with numeric sets",
      { ...routine, days: [{ day: "Day 1", exercises: [{ name: "Squat", sets: 4, reps: "8" }] }] },
    ],
  ])("rejects %s", (_name, value) => {
    expect(isRoutine(value)).toBe(false);
  });
});

describe("requestRoutine", () => {
  it("posts the form data and returns the routine", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, routine));
    vi.stubGlobal("fetch", fetchMock);

    await expect(requestRoutine(request)).resolves.toEqual(routine);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/generate-routine",
      expect.objectContaining({ method: "POST", body: JSON.stringify(request) })
    );
  });

  it.each([
    [429, "rateLimit"],
    [503, "busy"],
    [502, "unknown"],
    [400, "unknown"],
  ])("turns a %i response into the %s error", async (status, code) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(status, { error: "Oops" })));

    await expect(requestRoutine(request)).rejects.toMatchObject({ code });
  });

  it("does not need the error to have a JSON body", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 504 })));

    await expect(requestRoutine(request)).rejects.toMatchObject({ code: "unknown" });
  });

  it.each([
    ["is not a routine", JSON.stringify({ title: "Only a title" })],
    ["is not JSON", "<html>"],
  ])("rejects a response that %s", async (_name, body) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body)));

    await expect(requestRoutine(request)).rejects.toMatchObject({ code: "format" });
  });

  it("tells network errors apart", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(requestRoutine(request)).rejects.toMatchObject({ code: "network" });
  });
});

describe("splitDayLabel", () => {
  it("splits the day number from the focus", () => {
    expect(splitDayLabel("Day 1 - Upper Body Push", 0, "en")).toEqual({
      label: "Day 1",
      focus: "Upper Body Push",
    });
    expect(splitDayLabel("day 2: Legs", 1, "en")).toEqual({ label: "Day 2", focus: "Legs" });
    expect(splitDayLabel("Day 3 – Pull", 2, "en")).toEqual({ label: "Day 3", focus: "Pull" });
  });

  it("understands days in Spanish, with or without the accent", () => {
    expect(splitDayLabel("Día 1 - Pecho y Tríceps", 0, "es")).toEqual({
      label: "Día 1",
      focus: "Pecho y Tríceps",
    });
    expect(splitDayLabel("DIA 2: Piernas", 1, "es")).toEqual({ label: "Día 2", focus: "Piernas" });
  });

  it("handles a day without a focus", () => {
    expect(splitDayLabel("Day 4", 3, "en")).toEqual({ label: "Day 4", focus: "" });
  });

  it("keeps other titles as the focus and labels them by position", () => {
    expect(splitDayLabel("Full body", 1, "en")).toEqual({ label: "Day 2", focus: "Full body" });
  });
});

describe("summarizeRequest", () => {
  it("describes the request in short labels", () => {
    expect(summarizeRequest({ ...request, weight: 72.5 }, MESSAGES.en)).toEqual([
      "30 years",
      "72.5 kg",
      "Male",
      "Beginner",
      "Strength",
      "3 days a week",
    ]);
    expect(summarizeRequest({ ...request, weight: 72.5 }, MESSAGES.es)).toEqual([
      "30 años",
      "72,5 kg",
      "Masculino",
      "Principiante",
      "Fuerza",
      "3 días por semana",
    ]);
  });

  it("uses the singular for one day", () => {
    const oneDay = { ...request, daysPerWeek: 1 };
    expect(summarizeRequest(oneDay, MESSAGES.en)).toContain("1 day a week");
    expect(summarizeRequest(oneDay, MESSAGES.es)).toContain("1 día por semana");
  });
});

describe("routineToText", () => {
  it("formats the routine as plain text", () => {
    const text = routineToText({
      title: "Plan",
      description: "Desc",
      days: [
        {
          day: "Day 1 - Legs",
          exercises: [
            { name: "Squat", sets: "4", reps: "8-12" },
            { name: "Lunge", sets: "3", reps: "10 per leg" },
          ],
        },
        { day: "Day 2 - Push", exercises: [{ name: "Bench press", sets: "3", reps: "8" }] },
      ],
    });

    expect(text).toBe(
      "Plan\n\nDesc\n\nDay 1 - Legs\n1. Squat: 4 x 8-12\n2. Lunge: 3 x 10 per leg\n\nDay 2 - Push\n1. Bench press: 3 x 8"
    );
  });
});

describe("describeSetsAndReps", () => {
  it("names the units of numbers and ranges", () => {
    const squat = { name: "Squat", sets: "4", reps: "8-12" };
    const deadlift = { name: "Deadlift", sets: "1", reps: "1" };

    expect(describeSetsAndReps(squat, "en")).toBe("4 sets, 8-12 reps");
    expect(describeSetsAndReps(squat, "es")).toBe("4 series, 8-12 repeticiones");
    expect(describeSetsAndReps(deadlift, "en")).toBe("1 set, 1 rep");
    expect(describeSetsAndReps(deadlift, "es")).toBe("1 serie, 1 repetición");
  });

  it("keeps other reps as written", () => {
    expect(describeSetsAndReps({ name: "Plank", sets: "3", reps: "45 seconds" }, "en")).toBe(
      "3 sets, 45 seconds"
    );
    expect(describeSetsAndReps({ name: "Flexiones", sets: "2", reps: "Al fallo" }, "es")).toBe(
      "2 series, Al fallo"
    );
  });
});
