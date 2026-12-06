export type Experience = "beginner" | "intermediate" | "advanced";
export type Goal = "strength" | "hypertrophy" | "endurance";
export type Gender = "male" | "female" | "other";

export interface RoutineRequest {
  age: number;
  weight: number;
  experience: Experience;
  goal: Goal;
  gender: Gender;
  daysPerWeek: number;
  observations: string;
}

export type Exercise = { name: string; sets: string; reps: string };
export type RoutineDay = { day: string; exercises: Exercise[] };
export type Routine = { title: string; description: string; days: RoutineDay[] };

export const GENDER_LABELS: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
};

export const EXPERIENCE_LABELS: Record<Experience, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const GOAL_LABELS: Record<Goal, string> = {
  strength: "Strength",
  hypertrophy: "Hypertrophy",
  endurance: "Endurance",
};

// Same limits the API checks in api/_lib/routine.js.
export const LIMITS = {
  age: { min: 1, max: 120 },
  weight: { min: 1, max: 500 },
  daysPerWeek: { min: 1, max: 7 },
  observationsMaxLength: 500,
} as const;

const GENERIC_ERROR = "Could not generate the routine. Please try again later.";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isExercise = (value: unknown): value is Exercise =>
  isRecord(value) &&
  typeof value.name === "string" &&
  typeof value.sets === "string" &&
  typeof value.reps === "string";

const isRoutineDay = (value: unknown): value is RoutineDay =>
  isRecord(value) &&
  typeof value.day === "string" &&
  Array.isArray(value.exercises) &&
  value.exercises.every(isExercise);

export const isRoutine = (value: unknown): value is Routine =>
  isRecord(value) &&
  typeof value.title === "string" &&
  typeof value.description === "string" &&
  Array.isArray(value.days) &&
  value.days.length > 0 &&
  value.days.every(isRoutineDay);

/**
 * Asks the API for a routine. Throws an Error with a message that can be
 * shown to the user.
 */
export async function requestRoutine(request: RoutineRequest): Promise<Routine> {
  let response: Response;
  try {
    response = await fetch("/api/generate-routine", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      isRecord(body) && typeof body.error === "string" ? body.error : GENERIC_ERROR;
    throw new Error(message);
  }

  if (!isRoutine(body)) {
    throw new Error("The routine came back in an unexpected format. Please try again.");
  }

  return body;
}
