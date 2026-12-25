import { expect, test, type Page } from "@playwright/test";
import {
  ROUTINE,
  SPANISH_ROUTINE,
  expectNoSidewaysScroll,
  generateRoutine,
  heading,
  mockApi,
} from "./helpers";

const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

const WHITE = "rgb(255, 255, 255)";

test.describe("in a browser in Spanish", () => {
  test.use({ locale: "es-AR" });

  test("speaks Spanish and asks for the routine in Spanish", async ({ page }) => {
    const requests = await mockApi(page, { body: SPANISH_ROUTINE });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveTitle(/Tu rutina de gimnasio/);

    await page.getByLabel("Edad").fill("28");
    await page.getByLabel("Peso").fill("70");
    await page.getByRole("button", { name: "Generar mi rutina" }).click();

    await expect(heading(page, "Día 1 Pecho y Tríceps")).toBeVisible();
    await expect(page.getByText("4 series, 8-12 repeticiones")).toBeAttached();
    expect(requests[0].language).toBe("es");
    await expectNoSidewaysScroll(page);
  });

  test("fits on the smallest phones", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    await expect(heading(page, "Armá tu rutina")).toBeVisible();

    await expectNoSidewaysScroll(page);
  });

  test("remembers the switch to English", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "switch to English" }).click();
    await expect(heading(page, "Create your routine")).toBeVisible();

    await page.reload();
    await expect(heading(page, "Create your routine")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
});

test("remembers the theme", async ({ page }) => {
  await page.goto("/");
  const light = await background(page);

  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect.poll(() => background(page)).not.toBe(light);

  await page.reload();
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
  expect(await background(page)).not.toBe(light);
});

test("follows the theme of the system until the user chooses one", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("notices a theme change while the app is still loading", async ({ page }) => {
  let load = () => {};
  const isReady = new Promise<void>((resolve) => (load = resolve));
  await page.route("**/assets/*.js", async (route) => {
    await isReady;
    await route.continue();
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.emulateMedia({ colorScheme: "light" });
  load();

  await expect(heading(page, "Create your routine")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("prints only the routine, on white, also from the dark theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await mockApi(page, { body: ROUTINE });
  await page.goto("/");
  await generateRoutine(page);
  await expect(heading(page, ROUTINE.title)).toBeVisible();

  await page.emulateMedia({ media: "print" });

  expect(await background(page)).toBe(WHITE);
  await expect(page.locator("article")).toHaveCSS("background-color", WHITE);
  await expect(heading(page, ROUTINE.title)).toBeVisible();
  await expect(page.locator("form")).toBeHidden();
  await expect(page.getByRole("button")).toHaveCount(0);
  await expect(heading(page, "My routines")).toBeHidden();
});
