import { expect, expectedStatus, scrollToSection, test } from "../fixtures";

test.describe("Blog", () => {
  test("home page lists the three latest posts", async ({ page }) => {
    await page.goto("/");
    await scrollToSection(page, "writing");
    const rows = page.locator("#writing a[href^='/blog/']");
    await expect(rows).toHaveCount(3);
    await expect(rows.first()).toContainText("Cutting an agent's prompt by 80%");
  });

  test("all-posts page lists and filters posts", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.getByRole("heading", { level: 1, name: "Notes from the work" })).toBeVisible();
    const rows = page.locator("main a[href^='/blog/']");
    await expect(rows).toHaveCount(3);
    await expect(page.getByText("3 posts")).toBeVisible();

    await page.getByRole("button", { name: "Notes" }).click();
    await expect(page.getByRole("button", { name: "Notes" })).toHaveAttribute("aria-pressed", "true");
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText("Small models break on schemas");

    await page.getByRole("button", { name: "Updates" }).click();
    await expect(page.getByText("No posts of this type yet.")).toBeVisible();

    await page.getByRole("button", { name: "All" }).click();
    await expect(rows).toHaveCount(3);
  });

  test("a post renders its Markdown and links to neighbours", async ({ page }) => {
    await page.goto("/blog");
    await page.getByRole("link", { name: /Cutting an agent's prompt/ }).click();
    await expect(page).toHaveURL(/\/blog\/cutting-an-agents-prompt-by-80$/);
    await expect(page.getByRole("heading", { level: 1, name: "Cutting an agent's prompt by 80%" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "The baseline got expensive fast" })).toBeVisible();
    await expect(page.locator("article pre code")).toContainText("litellm.completion");
    await expect(page.getByText(/min read/)).toBeVisible();

    await page.getByRole("link", { name: /Older/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /Small models break on schemas/ })).toBeVisible();
    await page.getByRole("link", { name: "← All writing" }).click();
    await expect(page).toHaveURL(/\/blog$/);
  });

  test.describe("missing pages", () => {
    test.use({ allowedConsole: expectedStatus(404) });

    test("an unknown post shows the not-found page", async ({ page }) => {
      await page.goto("/blog/this-post-does-not-exist");
      await expect(page.getByRole("heading", { name: "This page drifted off." })).toBeVisible();
    });

    test("an unknown route shows the not-found page with a 404", async ({ page }) => {
      const response = await page.goto("/definitely-not-a-page");
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { name: "This page drifted off." })).toBeVisible();
      await page.getByRole("link", { name: /Back home/ }).click();
      await expect(page).toHaveURL(/\/$/);
    });
  });
});
