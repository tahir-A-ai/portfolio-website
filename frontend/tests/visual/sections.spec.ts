import path from "node:path";

import type { Page } from "@playwright/test";

import { expect, expectedStatus, settle, test } from "../fixtures";

// The 404 page is captured on purpose.
test.use({ allowedConsole: expectedStatus(404) });

/**
 * Captures every section at three screen sizes for visual review.
 * Output: tests/visual/captures/<browser>/<size>/<name>.png
 */

const SIZES = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 834, height: 1112 },
  { name: "mobile", width: 390, height: 844 },
] as const;

const SECTIONS = ["work", "experience", "writing", "about", "contact"] as const;

function capturePath(browser: string, size: string, name: string) {
  return path.join(__dirname, "captures", browser, size, `${name}.png`);
}

async function revealAll(page: Page) {
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible")));
  await settle(page, 1400);
}

for (const size of SIZES) {
  test.describe(`${size.name} (${size.width}×${size.height})`, () => {
    test.use({ viewport: { width: size.width, height: size.height } });

    test("home sections", async ({ page }, testInfo) => {
      const shot = (name: string, fullPage = false) => page.screenshot({ path: capturePath(testInfo.project.name, size.name, name), fullPage });

      await page.goto("/");
      await settle(page, 2600); // hero entrance + 3D fade-in
      await shot("01-hero");

      for (const [i, id] of SECTIONS.entries()) {
        await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
        await settle(page, 1500);
        await shot(`0${i + 2}-${id}`);
      }

      await revealAll(page);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await settle(page, 600);
      await shot("00-home-full", true);
    });

    test("project details and more projects", async ({ page }, testInfo) => {
      const shot = (name: string) => page.screenshot({ path: capturePath(testInfo.project.name, size.name, name) });
      await page.goto("/");
      await page.locator("#work").evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
      await settle(page);
      await page.locator("#work").getByRole("button", { name: /ParcelPilot/ }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await settle(page, 1200);
      await shot("10-project-dialog");
      await page.getByRole("dialog").evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: "instant" }));
      await settle(page, 400);
      await shot("11-project-dialog-bottom");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toBeHidden();

      await page.getByRole("button", { name: "More projects" }).click();
      await expect(page.locator("#work button[aria-haspopup='dialog']")).toHaveCount(8);
      await settle(page, 1400);
      await page.locator("#signaliq").evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
      await settle(page, 800);
      await shot("12-more-projects");
    });

    test("contact states", async ({ page }, testInfo) => {
      const shot = (name: string) => page.screenshot({ path: capturePath(testInfo.project.name, size.name, name) });
      await page.route("**/api/contact/", (route) =>
        route.fulfill({ status: 201, contentType: "application/json", body: '{"detail":"Message received."}' }),
      );
      await page.goto("/#contact");
      await settle(page, 1800);
      await page.getByRole("button", { name: /Send message/ }).click();
      await page.getByLabel("Name").scrollIntoViewIfNeeded();
      await settle(page, 500);
      await shot("13-contact-errors");
      await page.getByLabel("Name").fill("Grace Hopper");
      await page.getByLabel("Email").fill("grace@example.com");
      await page.getByLabel("Message").fill("I'd love to talk about an agent evaluation project.");
      await page.getByRole("button", { name: /Send message/ }).click();
      await expect(page.getByText("Thanks, your message is on its way.")).toBeVisible();
      await settle(page, 900);
      await shot("14-contact-success");
    });

    test("blog pages and 404", async ({ page }, testInfo) => {
      const shot = (name: string, fullPage = false) => page.screenshot({ path: capturePath(testInfo.project.name, size.name, name), fullPage });
      await page.goto("/blog");
      await settle(page, 1800);
      await shot("20-blog-index");
      await page.getByRole("button", { name: "Essays" }).click();
      await settle(page, 1200);
      await shot("21-blog-filtered");

      await page.goto("/blog/cutting-an-agents-prompt-by-80");
      await settle(page, 1800);
      await shot("22-post-top");
      await shot("23-post-full", true);

      await page.goto("/missing-page");
      await settle(page, 1800);
      await shot("24-not-found");
    });

    if (size.name === "mobile") {
      test("mobile menu", async ({ page }, testInfo) => {
        await page.goto("/");
        await settle(page, 1800);
        await page.getByRole("button", { name: "Open menu" }).click();
        await settle(page, 700);
        await page.screenshot({ path: capturePath(testInfo.project.name, size.name, "25-mobile-menu") });
      });
    }
  });
}
