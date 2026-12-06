import { ApiError } from "@google/genai";
import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_MODEL,
  generateRoutine,
  isQuotaError,
  routineSchema,
} from "./gemini.js";

const input = {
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
  days: [
    { day: "Day 1", exercises: [{ name: "Squat", sets: "4", reps: "8-12" }] },
  ],
};

const fakeClient = (text) => ({
  models: { generateContent: vi.fn().mockResolvedValue({ text }) },
});

describe("generateRoutine", () => {
  it("asks for JSON that follows the routine schema", async () => {
    const client = fakeClient(JSON.stringify(routine));

    await expect(generateRoutine(input, { apiKey: "key", client })).resolves.toEqual(
      routine
    );
    expect(client.models.generateContent).toHaveBeenCalledWith({
      model: DEFAULT_MODEL,
      contents: expect.stringContaining("exactly 3 training days"),
      config: {
        responseMimeType: "application/json",
        responseSchema: routineSchema(3),
      },
    });
  });

  it("uses the model it is given", async () => {
    const client = fakeClient(JSON.stringify(routine));

    await generateRoutine(input, { apiKey: "key", model: "other-model", client });

    expect(client.models.generateContent).toHaveBeenCalledWith(
      expect.objectContaining({ model: "other-model" })
    );
  });

  it("returns null when the response is not a routine", async () => {
    await expect(
      generateRoutine(input, { apiKey: "key", client: fakeClient("{}") })
    ).resolves.toBeNull();
    await expect(
      generateRoutine(input, { apiKey: "key", client: fakeClient(undefined) })
    ).resolves.toBeNull();
  });
});

describe("routineSchema", () => {
  it("asks for exactly the requested number of days", () => {
    const schema = routineSchema(5);

    expect(schema.properties.days).toMatchObject({ minItems: "5", maxItems: "5" });
    expect(schema.required).toEqual(["title", "description", "days"]);
  });
});

describe("isQuotaError", () => {
  it("only matches Gemini's 429 errors", () => {
    expect(isQuotaError(new ApiError({ message: "quota", status: 429 }))).toBe(true);
    expect(isQuotaError(new ApiError({ message: "bad key", status: 400 }))).toBe(false);
    expect(isQuotaError(new Error("network"))).toBe(false);
  });
});
