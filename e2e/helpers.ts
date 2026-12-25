import { expect, type Page } from "@playwright/test";
import type { Routine, RoutineRequest } from "../src/lib/routine";

export const ROUTINE: Routine = {
  title: "Three-Day Strength Plan for Intermediate Lifters With a Sore Knee",
  description: "Full-body strength work, adapted to protect the knee.",
  days: [
    {
      day: "Day 1 - Upper Body",
      exercises: [
        { name: "Flat bench press", sets: "4", reps: "6-8" },
        { name: "Seated cable row", sets: "4", reps: "8-10" },
      ],
    },
    {
      day: "Day 2 - Lower Body",
      exercises: [{ name: "Romanian deadlift", sets: "3", reps: "8-10" }],
    },
    {
      day: "Day 3 - Core",
      exercises: [{ name: "Plank", sets: "3", reps: "45 seconds" }],
    },
  ],
};

export const SPANISH_ROUTINE: Routine = {
  title: "Plan de fuerza",
  description: "Tres días de cuerpo completo.",
  days: [
    {
      day: "Día 1 - Pecho y Tríceps",
      exercises: [{ name: "Press de banca plano", sets: "4", reps: "8-12" }],
    },
  ],
};

type Answer = { status?: number; body: unknown };

/**
 * Answers the API calls with the given responses, in order, and repeats the
 * last one. Returns the requests the page sent.
 */
export async function mockApi(page: Page, ...answers: Answer[]): Promise<RoutineRequest[]> {
  const requests: RoutineRequest[] = [];
  await page.route("**/api/generate-routine", async (route) => {
    const { status = 200, body } = answers[Math.min(requests.length, answers.length - 1)];
    requests.push(route.request().postDataJSON());
    await route.fulfill({ status, json: body });
  });
  return requests;
}

/** Fills in the form in English and sends it. */
export async function generateRoutine(page: Page, { notes = "" } = {}) {
  await page.getByLabel("Age").fill("28");
  await page.getByLabel("Weight").fill("72.5");
  await page.getByLabel("Injuries or notes").fill(notes);
  await page.getByRole("button", { name: "Generate my routine" }).click();
}

export const heading = (page: Page, name: string) => page.getByRole("heading", { name });

export const readClipboard = (page: Page) =>
  page.evaluate(() => navigator.clipboard.readText());

/** The page must never scroll sideways. */
export async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
}
