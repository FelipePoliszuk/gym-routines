import { expect, test } from "@playwright/test";
import {
  ROUTINE,
  expectNoSidewaysScroll,
  generateRoutine,
  heading,
  mockApi,
  readClipboard,
} from "./helpers";

test("keeps the routines in the browser", async ({ page }) => {
  const requests = await mockApi(page, { body: ROUTINE });
  await page.goto("/");
  await expect(heading(page, "My routines")).toBeHidden();
  await generateRoutine(page);
  await expect(heading(page, "My routines")).toBeVisible();

  await page.reload();
  await page.getByRole("link", { name: "My routines" }).click();
  await page.getByRole("button", { name: new RegExp(`^${ROUTINE.title}`) }).click();

  await expect(heading(page, ROUTINE.title)).toBeInViewport();
  await expect(page.getByText("72.5 kg")).toBeVisible();
  // Opening a saved routine does not generate it again.
  expect(requests).toHaveLength(1);
});

test("fits on the smallest phones with saved routines", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await mockApi(page, { body: ROUTINE });
  await page.goto("/");
  await generateRoutine(page);
  await expect(page.getByRole("link", { name: "My routines" })).toBeVisible();

  await expectNoSidewaysScroll(page);
  // The name of the app stays on one line.
  const brand = await page.getByRole("link", { name: "Gym Routines" }).boundingBox();
  expect(brand?.height).toBeLessThan(40);
});

test("deletes a saved routine and can undo it", async ({ page }) => {
  await mockApi(page, { body: ROUTINE });
  await page.goto("/");
  await generateRoutine(page);
  const saved = page.getByRole("button", { name: new RegExp(`^${ROUTINE.title}`) });
  const remove = page.getByRole("button", { name: `Delete ${ROUTINE.title}` });

  await remove.click();
  await expect(saved).toBeHidden();
  await expect(page.getByRole("button", { name: "Undo" })).toBeFocused();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(saved).toBeVisible();

  await remove.click();
  await page.reload();
  await expect(heading(page, "Create your routine")).toBeVisible();
  await expect(heading(page, "My routines")).toBeHidden();
});

test("shares a routine in a link, without the answers", async ({ page, browser }) => {
  await mockApi(page, { body: ROUTINE });
  await page.goto("/");
  await generateRoutine(page, { notes: "Knee injury" });
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByText("Link copied.")).toContainText("may mention your notes");
  const link = await readClipboard(page);

  // Someone else opens it, in a browser of their own.
  const context = await browser.newContext({ locale: "en-US" });
  const friend = await context.newPage();
  await friend.goto(link);

  await expect(heading(friend, ROUTINE.title)).toBeInViewport();
  await expect(friend.getByText("Shared routine")).toBeVisible();
  await expect(friend.getByText("Romanian deadlift")).toBeVisible();
  await expect(friend.getByText("72.5 kg")).toBeHidden();
  await expect(friend.getByText("Knee injury")).toBeHidden();

  await friend.getByRole("button", { name: "Save" }).click();
  await expect(friend.getByText("Saved in My routines.")).toBeVisible();
  await expect(friend.getByRole("button", { name: "Save" })).toBeHidden();

  // Opening the link again finds the saved copy instead of offering to save it twice.
  await friend.reload();
  await expect(heading(friend, ROUTINE.title)).toBeVisible();
  await expect(friend.getByRole("button", { name: "Save" })).toBeHidden();
  await context.close();
});

test("uses the share menu on phones", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Computers copy the link instead");
  await page.addInitScript(() => {
    navigator.share = async (data) => {
      document.title = data?.url ?? "";
    };
  });
  await mockApi(page, { body: ROUTINE });
  await page.goto("/");
  await generateRoutine(page);

  await page.getByRole("button", { name: "Share" }).click();

  await expect(page).toHaveTitle(/\/#r=[\w-]+$/);
});

test("says when a shared link is broken", async ({ page }) => {
  await page.goto("/#r=broken");

  await expect(page.getByRole("alert")).toContainText("This link does not work");
  await expect(page.getByRole("button", { name: "Try again" })).toBeHidden();
});
