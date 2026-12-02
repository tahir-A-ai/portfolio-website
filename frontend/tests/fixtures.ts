import { test as base, expect, type Page } from "@playwright/test";

/** Console noise from browsers' software WebGL in headless mode; not caused by the site. */
const IGNORED = [/WebGL/i, /GPU stall/i, /swiftshader/i, /Download the React DevTools/i];

type Fixtures = { consoleErrors: string[] };
type Options = { allowedConsole: { patterns: RegExp[] } };

/**
 * Every test fails if the page logs a console error or throws (hydration
 * mismatches, React warnings promoted to errors, failed scripts...).
 * Tests that deliberately trigger an error response opt in with
 * `test.use({ allowedConsole: [...] })`.
 */
export const test = base.extend<Fixtures & Options>({
  allowedConsole: [{ patterns: [] }, { option: true }],
  consoleErrors: [
    async ({ page, allowedConsole }, use) => {
      const errors: string[] = [];
      const ignored = [...IGNORED, ...allowedConsole.patterns];
      page.on("console", (msg) => {
        if (msg.type() === "error" && !ignored.some((re) => re.test(msg.text()))) errors.push(msg.text());
      });
      page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
      await use(errors);
      expect(errors, `console errors on ${page.url()}`).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Browsers log failed responses; use this where a test triggers one on purpose. */
export const expectedStatus = (...codes: number[]) => ({
  patterns: codes.map((code) => new RegExp(`Failed to load resource: the server responded with a status of ${code}`)),
});

/** Wait until scroll-reveal animations inside the viewport have finished. */
export async function settle(page: Page, ms = 1300) {
  await page.waitForTimeout(ms);
}

export async function scrollToSection(page: Page, id: string) {
  await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await settle(page);
}
