import { afterEach, describe, expect, it, vi } from "vitest";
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

  it("throws the server's error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(429, { error: "Too many requests." }))
    );

    await expect(requestRoutine(request)).rejects.toThrow("Too many requests.");
  });

  it("uses a generic message when the error has no JSON body", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 504 })));

    await expect(requestRoutine(request)).rejects.toThrow("Could not generate the routine");
  });

  it("rejects a response that is not a routine", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(200, { title: "Only a title" }))
    );

    await expect(requestRoutine(request)).rejects.toThrow("unexpected format");
  });

  it("explains network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(requestRoutine(request)).rejects.toThrow("Could not reach the server");
  });
});

describe("splitDayLabel", () => {
  it("splits the day number from the focus", () => {
    expect(splitDayLabel("Day 1 - Upper Body Push", 0)).toEqual({
      label: "Day 1",
      focus: "Upper Body Push",
    });
    expect(splitDayLabel("day 2: Legs", 1)).toEqual({ label: "Day 2", focus: "Legs" });
    expect(splitDayLabel("Day 3 – Pull", 2)).toEqual({ label: "Day 3", focus: "Pull" });
  });

  it("handles a day without a focus", () => {
    expect(splitDayLabel("Day 4", 3)).toEqual({ label: "Day 4", focus: "" });
  });

  it("keeps other titles as the focus and labels them by position", () => {
    expect(splitDayLabel("Full body", 1)).toEqual({ label: "Day 2", focus: "Full body" });
  });
});

describe("summarizeRequest", () => {
  it("describes the request in short labels", () => {
    expect(summarizeRequest({ ...request, weight: 72.5 })).toEqual([
      "30 years",
      "72.5 kg",
      "Male",
      "Beginner",
      "Strength",
      "3 days a week",
    ]);
  });

  it("uses the singular for one day", () => {
    expect(summarizeRequest({ ...request, daysPerWeek: 1 })).toContain("1 day a week");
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
    expect(describeSetsAndReps({ name: "Squat", sets: "4", reps: "8-12" })).toBe("4 sets, 8-12 reps");
    expect(describeSetsAndReps({ name: "Deadlift", sets: "1", reps: "1" })).toBe("1 set, 1 rep");
  });

  it("keeps other reps as written", () => {
    expect(describeSetsAndReps({ name: "Plank", sets: "3", reps: "45 seconds" })).toBe(
      "3 sets, 45 seconds"
    );
    expect(describeSetsAndReps({ name: "Push-up", sets: "2", reps: "To failure" })).toBe(
      "2 sets, To failure"
    );
  });
});
