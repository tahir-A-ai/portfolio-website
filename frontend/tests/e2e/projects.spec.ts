import { expect, scrollToSection, test } from "../fixtures";

test.describe("Projects", () => {
  test("shows four featured projects first", async ({ page }) => {
    await page.goto("/");
    await scrollToSection(page, "work");
    const cards = page.locator("#work button[aria-haspopup='dialog']");
    await expect(cards).toHaveCount(4);
    await expect(cards.first()).toContainText("Agent Benchmarks");
  });

  test("opens a project, browses with buttons and keys, and closes", async ({ page }) => {
    await page.goto("/");
    await scrollToSection(page, "work");
    await page.locator("#work").getByRole("button", { name: /ParcelPilot/ }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "ParcelPilot" })).toBeVisible();
    await expect(dialog.getByText("What I did")).toBeVisible();
    await expect(dialog.getByText("~80%")).toBeVisible();
    await expect(dialog.getByRole("link", { name: /View on GitHub/ })).toHaveAttribute("href", /github\.com\/tahir-A-ai/);
    await expect(page).toHaveURL(/#parcelpilot$/);

    await dialog.getByRole("button", { name: /Next/ }).click();
    await expect(dialog.getByRole("heading", { name: "Service Orchestrator" })).toBeVisible();
    await expect(page).toHaveURL(/#service-orchestrator$/);

    await page.keyboard.press("ArrowLeft");
    await expect(dialog.getByRole("heading", { name: "ParcelPilot" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page).not.toHaveURL(/#parcelpilot/);
  });

  test("internal projects explain the code is private", async ({ page }) => {
    await page.goto("/");
    await scrollToSection(page, "work");
    await page.locator("#work").getByRole("button", { name: /Agent Benchmarks/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("Internal project; the code isn't public.")).toBeVisible();
    await expect(dialog.getByRole("link", { name: /View on GitHub/ })).toHaveCount(0);
    // Close by clicking the backdrop (outside the sheet).
    await page.mouse.click(8, 450);
    await expect(dialog).toBeHidden();
  });

  test("'More projects' loads the rest", async ({ page }) => {
    await page.goto("/");
    await scrollToSection(page, "work");
    await page.getByRole("button", { name: "More projects" }).click();
    const cards = page.locator("#work button[aria-haspopup='dialog']");
    await expect(cards).toHaveCount(8);
    await expect(page.locator("#work").getByText(/All 8 projects shown/)).toBeVisible();
    await expect(page.getByRole("button", { name: "More projects" })).toHaveCount(0);
    await expect(cards.nth(4)).toContainText("SignalIQ");
  });

  test("a shared link opens that project, even one not loaded yet", async ({ page }) => {
    await page.goto("/#sovrano");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Sovrano" })).toBeVisible();
    await expect(dialog.getByText(/06 \/ 08/)).toBeVisible();
  });
});
