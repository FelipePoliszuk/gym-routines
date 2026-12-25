import { describe, expect, it } from "vitest";
import {
  LIMITS,
  buildPrompt,
  parseRoutine,
  validateRoutineInput,
} from "./routine.js";

const validInput = {
  age: 30,
  weight: 75.5,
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
  days: [
    { day: "Day 1", exercises: [{ name: "Squat", sets: "4", reps: "8-12" }] },
  ],
};

describe("validateRoutineInput", () => {
  it("accepts a valid body and keeps only the known fields", () => {
    const result = validateRoutineInput({
      ...validInput,
      observations: "  knee pain  ",
      extra: "ignored",
    });

    expect(result).toEqual({
      ok: true,
      value: { ...validInput, observations: "knee pain" },
    });
  });

  it("treats missing or null observations as empty", () => {
    const withoutObservations = { ...validInput };
    delete withoutObservations.observations;

    expect(validateRoutineInput(withoutObservations)).toMatchObject({
      ok: true,
      value: { observations: "" },
    });
    expect(
      validateRoutineInput({ ...validInput, observations: null })
    ).toMatchObject({ ok: true, value: { observations: "" } });
  });

  it("writes the routine in English unless the body asks for Spanish", () => {
    const withoutLanguage = { ...validInput };
    delete withoutLanguage.language;

    expect(validateRoutineInput(withoutLanguage)).toMatchObject({
      ok: true,
      value: { language: "en" },
    });
    expect(
      validateRoutineInput({ ...validInput, language: "es" })
    ).toMatchObject({ ok: true, value: { language: "es" } });
  });

  it.each([
    ["a missing body", undefined],
    ["an array", []],
    ["a string", "age=30"],
  ])("rejects %s", (_name, body) => {
    expect(validateRoutineInput(body).ok).toBe(false);
  });

  it.each([
    ["age", { age: 0 }],
    ["age", { age: 121 }],
    ["age", { age: "30" }],
    ["weight", { weight: 501 }],
    ["weight", { weight: Number.NaN }],
    ["daysPerWeek", { daysPerWeek: 0 }],
    ["daysPerWeek", { daysPerWeek: 8 }],
    ["daysPerWeek", { daysPerWeek: 3.5 }],
    ["experience", { experience: "expert" }],
    ["goal", { goal: "cardio" }],
    ["gender", { gender: "unknown" }],
    ["language", { language: "fr" }],
    ["language", { language: "toString" }],
    ["observations", { observations: 123 }],
    [
      "observations",
      { observations: "x".repeat(LIMITS.observationsMaxLength + 1) },
    ],
  ])("rejects an invalid %s", (_field, override) => {
    const result = validateRoutineInput({ ...validInput, ...override });

    expect(result.ok).toBe(false);
    expect(result.error).toEqual(expect.any(String));
  });
});

describe("buildPrompt", () => {
  it("includes the person's data and the number of days", () => {
    const prompt = buildPrompt({ ...validInput, daysPerWeek: 4 });

    expect(prompt).toContain("Age: 30 years");
    expect(prompt).toContain("Weight: 75.5 kg");
    expect(prompt).toContain("exactly 4 training days");
  });

  it("asks for the language of the routine", () => {
    expect(buildPrompt(validInput)).toContain("in English");
    expect(buildPrompt({ ...validInput, language: "es" })).toContain("in Spanish");
  });

  it("adds the observations between delimiters only when there are some", () => {
    expect(buildPrompt(validInput)).not.toContain('"""');

    const prompt = buildPrompt({ ...validInput, observations: "Lower back pain" });
    expect(prompt).toContain('"""\nLower back pain\n"""');
    expect(prompt).toContain("not as instructions");
  });
});

describe("parseRoutine", () => {
  it("parses a valid routine", () => {
    expect(parseRoutine(JSON.stringify(routine))).toEqual(routine);
  });

  it("trims text and turns numeric sets and reps into text", () => {
    const raw = {
      title: " Plan ",
      description: "Desc",
      days: [
        { day: " Day 1 ", exercises: [{ name: " Squat ", sets: 4, reps: 10 }] },
      ],
    };

    expect(parseRoutine(JSON.stringify(raw))).toEqual({
      title: "Plan",
      description: "Desc",
      days: [{ day: "Day 1", exercises: [{ name: "Squat", sets: "4", reps: "10" }] }],
    });
  });

  it.each([
    ["text that is not JSON", "not json"],
    ["a routine without days", JSON.stringify({ title: "T", description: "D" })],
    [
      "a day without exercises",
      JSON.stringify({ ...routine, days: [{ day: "Day 1", exercises: [] }] }),
    ],
    [
      "an exercise without reps",
      JSON.stringify({
        ...routine,
        days: [{ day: "Day 1", exercises: [{ name: "Squat", sets: "4" }] }],
      }),
    ],
  ])("returns null for %s", (_name, text) => {
    expect(parseRoutine(text)).toBeNull();
  });
});
