import { afterEach, describe, expect, it, vi } from "vitest";
import { isRoutine, requestRoutine, type RoutineRequest } from "./routine";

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
