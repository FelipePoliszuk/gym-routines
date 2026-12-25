import { expect, test } from "@playwright/test";
import {
  ROUTINE,
  expectNoSidewaysScroll,
  generateRoutine,
  heading,
  mockApi,
  readClipboard,
} from "./helpers";

test("generates a routine from the answers", async ({ page }) => {
  const requests = await mockApi(page, { body: ROUTINE });
  await page.goto("/");

  // The radio buttons are hidden behind their labels, which are what people click.
  await page.getByText("Intermediate", { exact: true }).click();
  await page.getByText("Hypertrophy", { exact: true }).click();
  await page.getByText("4", { exact: true }).click();
  await generateRoutine(page, { notes: "Knee injury" });

  await expect(heading(page, ROUTINE.title)).toBeFocused();
  await expect(heading(page, ROUTINE.title)).toBeInViewport();
  await expect(heading(page, "Day 2 Lower Body")).toBeVisible();
  await expect(page.getByText("4 sets, 6-8 reps")).toBeAttached();
  await expect(page.getByRole("list", { name: "Your answers" }).getByRole("listitem")).toHaveText([
    "28 years",
    "72.5 kg",
    "Male",
    "Intermediate",
    "Hypertrophy",
    "4 days a week",
  ]);
  expect(requests).toEqual([
    {
      age: 28,
      weight: 72.5,
      gender: "male",
      experience: "intermediate",
      goal: "hypertrophy",
      daysPerWeek: 4,
      observations: "Knee injury",
      language: "en",
    },
  ]);
  await expectNoSidewaysScroll(page);
});

test("does not send the form without the required answers", async ({ page }) => {
  const requests = await mockApi(page, { body: ROUTINE });
  await page.goto("/");

  await page.getByRole("button", { name: "Generate my routine" }).click();

  await expect(page.getByLabel("Age")).toBeFocused();
  expect(requests).toEqual([]);
});

test("shows progress and blocks the form while it waits", async ({ page }) => {
  let answer = () => {};
  const isAnswered = new Promise<void>((resolve) => (answer = resolve));
  await page.route("**/api/generate-routine", async (route) => {
    await isAnswered;
    await route.fulfill({ json: ROUTINE });
  });
  await page.goto("/");
  await generateRoutine(page);

  await expect(page.getByText("Generating your routine.")).toBeInViewport();
  await expect(page.getByRole("button", { name: "Generating..." })).toBeDisabled();

  answer();
  await expect(heading(page, ROUTINE.title)).toBeVisible();
  await expect(page.getByRole("button", { name: "Generate my routine" })).toBeEnabled();
});

test("explains an error and tries again with the same answers", async ({ page }) => {
  const requests = await mockApi(page, { status: 503, body: { error: "Busy" } }, { body: ROUTINE });
  await page.goto("/");
  await generateRoutine(page);

  await expect(page.getByRole("alert")).toContainText("The AI service is busy right now.");
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(heading(page, ROUTINE.title)).toBeVisible();
  await expect(page.getByRole("alert")).toBeHidden();
  expect(requests).toHaveLength(2);
  expect(requests[1]).toEqual(requests[0]);
});

test("copies the routine as text and goes back to the form", async ({ page }) => {
  await mockApi(page, { body: ROUTINE });
  await page.goto("/");
  await generateRoutine(page);

  await page.getByRole("button", { name: "Copy" }).click();
  await expect(page.getByText("Routine copied to the clipboard.")).toBeVisible();
  expect(await readClipboard(page)).toContain("Day 1 - Upper Body\n1. Flat bench press: 4 x 6-8");

  await page.getByRole("button", { name: "Generate another" }).click();
  await expect(page.getByLabel("Age")).toBeFocused();
  await expect(page.getByLabel("Age")).toHaveValue("28");
});
