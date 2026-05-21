import { expect, test, type Page } from "@playwright/test";

async function mockGeminiRoutes(page: Page) {
  await page.route("**/api/comment", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ comment: "테스트 코멘트", fallback: false }),
    }),
  );
  await page.route("**/api/summary", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ summary: "테스트 총평", fallback: false }),
    }),
  );
}

test.beforeEach(async ({ context }) => {
  await context.clearCookies();
});

test("happy path: 시작 → 30문제 → 결과 → 다시 풀기", async ({ page }) => {
  await mockGeminiRoutes(page);
  await page.goto("/");

  // Start screen
  await page.getByRole("button", { name: /중간/ }).click();
  await page.getByRole("button", { name: "시작" }).click();

  // Loop through 30 questions
  for (let i = 0; i < 30; i++) {
    await expect(page.getByText(`${i + 1} / 30`)).toBeVisible();
    await page.getByTestId("quiz-choice").first().click();
    const next = page.getByRole("button", { name: "다음" });
    await expect(next).toBeEnabled();
    await next.click();
  }

  // Result screen
  await expect(page.getByText(/^\d+ \/ 30$/)).toBeVisible();
  await expect(page.getByText("맞췄어요")).toBeVisible();
  await expect(page.getByText("테스트 총평")).toBeVisible();

  // Retry → back to Start with tone preselected
  await page.getByRole("button", { name: "다시 풀기" }).click();
  await expect(page.getByText("넌센스 퀴즈 30")).toBeVisible();
  await expect(page.getByRole("button", { name: /중간/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("dark mode toggle persists across reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: /다크모드로 전환/ }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("tone selection persists across reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /강함/ }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: /강함/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
