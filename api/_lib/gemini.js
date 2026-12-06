import { ApiError, GoogleGenAI, Type } from "@google/genai";
import { buildPrompt, parseRoutine } from "./routine.js";

// Google no longer offers gemini-2.5-flash to new API keys and suggests this one.
export const DEFAULT_MODEL = "gemini-3.5-flash-lite";

/**
 * Response schema for Gemini's structured output: the model has to return
 * JSON with this shape and exactly `daysPerWeek` days.
 *
 * @param {number} daysPerWeek
 */
export function routineSchema(daysPerWeek) {
  const exercise = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: "Exercise name, e.g. Flat bench press" },
      sets: { type: Type.STRING, description: 'Number of sets, e.g. "4"' },
      reps: {
        type: Type.STRING,
        description: 'Repetitions per set, e.g. "8-12" or "To failure"',
      },
    },
    required: ["name", "sets", "reps"],
    propertyOrdering: ["name", "sets", "reps"],
  };

  const day = {
    type: Type.OBJECT,
    properties: {
      day: {
        type: Type.STRING,
        description: 'Day number and focus, e.g. "Day 1 - Chest and Triceps"',
      },
      exercises: { type: Type.ARRAY, items: exercise, minItems: "1" },
    },
    required: ["day", "exercises"],
    propertyOrdering: ["day", "exercises"],
  };

  return {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "A descriptive title for the routine" },
      description: {
        type: Type.STRING,
        description:
          "A summary of the person's profile and goal. Mention any adaptations made for their observations.",
      },
      days: {
        type: Type.ARRAY,
        items: day,
        minItems: String(daysPerWeek),
        maxItems: String(daysPerWeek),
      },
    },
    required: ["title", "description", "days"],
    propertyOrdering: ["title", "description", "days"],
  };
}

/**
 * Asks Gemini for a routine.
 *
 * @param {import("./routine.js").RoutineInput} input
 * @param {{ apiKey: string, model?: string, client?: Pick<GoogleGenAI, "models"> }} options
 *   `client` lets tests replace the Gemini client.
 * @returns {Promise<import("./routine.js").Routine | null>} null when the
 *   response does not have the routine format
 */
export async function generateRoutine(input, { apiKey, model = DEFAULT_MODEL, client }) {
  const ai = client ?? new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model,
    contents: buildPrompt(input),
    config: {
      responseMimeType: "application/json",
      responseSchema: routineSchema(input.daysPerWeek),
    },
  });
  return parseRoutine(response.text ?? "");
}

/** True when Gemini rejected the request because of its rate or quota limits. */
export const isQuotaError = (error) =>
  error instanceof ApiError && error.status === 429;
