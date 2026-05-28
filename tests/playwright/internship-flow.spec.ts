import { expect, test } from "@playwright/test";

test("demo user can login, create internship, and delete it", async ({ page }) => {
  const suffix = `${Date.now()}`;
  const company = `Playwright Co ${suffix}`;
  const role = `QA Intern ${suffix}`;

  await page.goto("/login");

  await page.getByRole("textbox", { name: "Email" }).fill("demo@tracker.app");
  await page.getByLabel("Password").fill("demo1234");
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(page).toHaveURL(/\/dashboard/);

  await page.getByRole("button", { name: "Create new application" }).first().click();
  await expect(page).toHaveURL(/\/dashboard\/create/);

  await page.getByRole("textbox", { name: "Company" }).fill(company);
  await page.getByRole("textbox", { name: "Role" }).fill(role);
  await page.getByRole("textbox", { name: "Notes" }).fill("Created by Playwright E2E test.");

  await page.getByRole("button", { name: "Create application" }).click();
  await expect(page).toHaveURL(/\/dashboard\/applications/);

  const row = page.locator("article", { hasText: company }).first();
  await expect(row).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await row.getByRole("button", { name: "Delete" }).click();

  await expect(row).toHaveCount(0);
});
