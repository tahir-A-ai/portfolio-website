import { expect, scrollToSection, test } from "../fixtures";

test.describe("Home page", () => {
  test("hero introduces Tahir and shows current employment", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Tahir Ali/);
    await expect(page.getByRole("heading", { level: 1, name: "Tahir Ali" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Python & AI Developer at Samaritan Technologies/ })).toBeVisible();
    await expect(page.getByText("I build AI agents, LLM pipelines and the backend that runs them.")).toBeVisible();
  });

  test("every section is present in order", async ({ page }) => {
    await page.goto("/");
    const ids = await page.locator("main > section[id]").evaluateAll((els) => els.map((el) => el.id));
    expect(ids).toEqual(["top", "work", "experience", "writing", "about", "contact"]);
  });

  test("hero canvas renders with WebGL", async ({ page, browserName }) => {
    test.skip(browserName === "firefox", "Headless Firefox may not expose WebGL; the CSS fallback covers it.");
    await page.goto("/");
    await expect(page.locator("canvas[data-ready='true']")).toHaveCount(1);
  });

  test("experience section shows the current role and education", async ({ page }) => {
    await page.goto("/");
    await scrollToSection(page, "experience");
    const section = page.locator("#experience");
    await expect(section.getByText("Currently employed · Samaritan Technologies")).toBeVisible();
    await expect(section.getByRole("heading", { name: "Python & AI Developer" })).toBeVisible();
    await expect(section.getByText("Current", { exact: true })).toBeVisible();
    await expect(section.getByRole("heading", { name: "BS Software Engineering" })).toBeVisible();
    await expect(section.getByText("3.59")).toBeVisible();
    await expect(section.getByText("Dean's List")).toBeVisible();
  });

  test("about section offers the résumé download", async ({ page, request }) => {
    await page.goto("/");
    await scrollToSection(page, "about");
    const resume = page.locator("#about").getByRole("link", { name: /Résumé/ });
    await expect(resume).toBeVisible();
    await expect(resume).toHaveAttribute("download", "");
    const href = await resume.getAttribute("href");
    const response = await request.get(href!);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("pdf");
    await expect(page.locator("#about").getByText(/research MS/)).toHaveCount(0);
    await expect(page.getByText(/Academic CV/)).toHaveCount(0);
  });

  test("desktop navigation scrolls to sections", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop navigation only");
    await page.goto("/");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Experience" }).click();
    await expect(page).toHaveURL(/#experience$/);
    await expect(page.locator("#experience h2")).toBeInViewport();
  });

  test("mobile menu opens and navigates", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Mobile only");
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await toggle.click();
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "About" }).click();
    await expect(menu).toBeHidden();
    await expect(page.locator("#about")).toBeInViewport();
  });
});
