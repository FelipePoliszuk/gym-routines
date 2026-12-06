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

const DAY_TITLE = /^\s*day\s*(\d+)\s*(?:[-–—:|]\s*(.*))?$/i;

/**
 * Splits a day title such as "Day 1 - Chest and Triceps" into its label
 * ("Day 1") and its focus ("Chest and Triceps"). A title that does not start
 * with "Day N" is kept whole as the focus, labeled by its position.
 */
export function splitDayLabel(day: string, index: number): { label: string; focus: string } {
  const match = DAY_TITLE.exec(day);
  if (!match) return { label: `Day ${index + 1}`, focus: day.trim() };
  return { label: `Day ${match[1]}`, focus: (match[2] ?? "").trim() };
}

/** Short labels that describe a request, such as "34 years" or "3 days a week". */
export function summarizeRequest(request: RoutineRequest): string[] {
  const { age, weight, daysPerWeek } = request;
  return [
    `${age} ${age === 1 ? "year" : "years"}`,
    `${weight} kg`,
    GENDER_LABELS[request.gender],
    EXPERIENCE_LABELS[request.experience],
    GOAL_LABELS[request.goal],
    `${daysPerWeek} ${daysPerWeek === 1 ? "day" : "days"} a week`,
  ];
}

const NUMBER_OR_RANGE = /^\d+(?:\s*[-–]\s*\d+)?$/;

/**
 * Sets and reps in words, such as "3 sets, 8-12 reps", for screen readers.
 * Reps that are not a number or a range ("45 seconds", "To failure") stay as written.
 */
export function describeSetsAndReps({ sets, reps }: Exercise): string {
  const setsText = NUMBER_OR_RANGE.test(sets) ? `${sets} ${sets === "1" ? "set" : "sets"}` : sets;
  const repsText = NUMBER_OR_RANGE.test(reps) ? `${reps} ${reps === "1" ? "rep" : "reps"}` : reps;
  return `${setsText}, ${repsText}`;
}

/** The routine as plain text, to paste in notes or a message. */
export function routineToText(routine: Routine): string {
  const days = routine.days.map((day) =>
    [
      day.day,
      ...day.exercises.map(
        (exercise, i) => `${i + 1}. ${exercise.name}: ${exercise.sets} x ${exercise.reps}`
      ),
    ].join("\n")
  );
  return [routine.title, routine.description, ...days].join("\n\n");
}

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
