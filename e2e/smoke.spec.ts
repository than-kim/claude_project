import { expect, test } from "@playwright/test";

test("home page loads with the quiz title", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("넌센스 퀴즈 30");
});
