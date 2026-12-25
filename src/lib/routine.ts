import { MESSAGES, isLanguage, type Language, type Messages } from "./messages";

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
  /** The language Gemini writes the routine in. */
  language: Language;
}

export type Exercise = { name: string; sets: string; reps: string };
export type RoutineDay = { day: string; exercises: Exercise[] };
export type Routine = { title: string; description: string; days: RoutineDay[] };

// Same limits the API checks in api/_lib/routine.js.
export const LIMITS = {
  age: { min: 1, max: 120 },
  weight: { min: 1, max: 500 },
  daysPerWeek: { min: 1, max: 7 },
  observationsMaxLength: 500,
} as const;

const DAY_TITLE = /^\s*(?:day|d[ií]a)\s*(\d+)\s*(?:[-–—:|]\s*(.*))?$/i;

/**
 * Splits a day title such as "Day 1 - Chest and Triceps" into its label
 * ("Day 1") and its focus ("Chest and Triceps"). A title that does not start
 * with "Day N" is kept whole as the focus, labeled by its position.
 */
export function splitDayLabel(
  day: string,
  index: number,
  language: Language
): { label: string; focus: string } {
  const match = DAY_TITLE.exec(day);
  const number = match ? Number(match[1]) : index + 1;
  const focus = match ? (match[2] ?? "") : day;
  return { label: MESSAGES[language].routine.day(number), focus: focus.trim() };
}

/** Short labels that describe a request, such as "34 years" or "3 days a week". */
export function summarizeRequest(request: RoutineRequest, t: Messages): string[] {
  return [
    t.years(request.age),
    t.kilos(request.weight),
    t.genders[request.gender],
    t.experiences[request.experience],
    t.goals[request.goal],
    t.daysAWeek(request.daysPerWeek),
  ];
}

const NUMBER_OR_RANGE = /^\d+(?:\s*[-–]\s*\d+)?$/;

/**
 * Sets and reps in words, such as "3 sets, 8-12 reps", for screen readers.
 * Reps that are not a number or a range ("45 seconds", "To failure") stay as written.
 */
export function describeSetsAndReps({ sets, reps }: Exercise, language: Language): string {
  const t = MESSAGES[language].routine;
  const setsText = NUMBER_OR_RANGE.test(sets) ? t.sets(sets) : sets;
  const repsText = NUMBER_OR_RANGE.test(reps) ? t.reps(reps) : reps;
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

export const isRecord = (value: unknown): value is Record<string, unknown> =>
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

const isKeyOf = (record: object, key: unknown): boolean =>
  typeof key === "string" && Object.hasOwn(record, key);

export const isRoutineRequest = (value: unknown): value is RoutineRequest =>
  isRecord(value) &&
  typeof value.age === "number" &&
  typeof value.weight === "number" &&
  typeof value.daysPerWeek === "number" &&
  typeof value.observations === "string" &&
  isLanguage(value.language) &&
  isKeyOf(MESSAGES.en.experiences, value.experience) &&
  isKeyOf(MESSAGES.en.goals, value.goal) &&
  isKeyOf(MESSAGES.en.genders, value.gender);

export type RoutineErrorCode = "network" | "rateLimit" | "busy" | "format" | "unknown";

/** Why there is no routine. The interface turns the code into a message. */
export class RoutineError extends Error {
  readonly code: RoutineErrorCode;

  constructor(code: RoutineErrorCode) {
    super(`Could not get the routine: ${code}`);
    this.name = "RoutineError";
    this.code = code;
  }
}

const ERROR_CODES: Record<number, RoutineErrorCode> = { 429: "rateLimit", 503: "busy" };

/** Asks the API for a routine. Throws a RoutineError when there is none. */
export async function requestRoutine(request: RoutineRequest): Promise<Routine> {
  let response: Response;
  try {
    response = await fetch("/api/generate-routine", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch {
    throw new RoutineError("network");
  }

  if (!response.ok) throw new RoutineError(ERROR_CODES[response.status] ?? "unknown");

  const body: unknown = await response.json().catch(() => null);
  if (!isRoutine(body)) throw new RoutineError("format");
  return body;
}
