import { expect, expectedStatus, scrollToSection, test } from "../fixtures";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

test.describe("Contact", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await scrollToSection(page, "contact");
  });

  test("validates fields before sending", async ({ page }) => {
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
    await expect(page.getByText("Please write at least 10 characters.")).toBeVisible();
    await expect(page.getByLabel("Name")).toBeFocused();

    await page.getByLabel("Name").fill("Ada");
    await expect(page.getByText("Please enter your name.")).toHaveCount(0);
  });

  test("sends a real message to the API and shows a success state", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "One real submission is enough; other browsers use a mocked API below.");
    await page.getByLabel("Name").fill("Playwright Test");
    await page.getByLabel("Email").fill("playwright@example.com");
    await page.getByLabel("Message").fill("Hello from the end-to-end test suite. Please ignore.");
    const [response] = await Promise.all([
      page.waitForResponse((r) => r.url().startsWith(`${API}/api/contact/`) && r.request().method() === "POST"),
      page.getByRole("button", { name: /Send message/ }).click(),
    ]);
    expect(response.status()).toBe(201);
    await expect(page.getByText("Thanks, your message is on its way.")).toBeVisible();
    await page.getByRole("button", { name: "Send another message" }).click();
    await expect(page.getByLabel("Name")).toHaveValue("");
  });

  test("success state with a mocked API", async ({ page }) => {
    await page.route(`${API}/api/contact/`, (route) =>
      route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ detail: "Message received." }) }),
    );
    await page.getByLabel("Name").fill("Grace Hopper");
    await page.getByLabel("Email").fill("grace@example.com");
    await page.getByLabel("Message").fill("Testing the success state in every browser.");
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.getByText("Thanks, your message is on its way.")).toBeVisible();
  });

  test.describe("error responses", () => {
    test.use({ allowedConsole: expectedStatus(400, 429) });

    test("shows server-side field errors and rate limiting", async ({ page }) => {
      let call = 0;
      await page.route(`${API}/api/contact/`, (route) => {
        call += 1;
        return call === 1
          ? route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ email: ["Enter a valid email address."] }) })
          : route.fulfill({ status: 429, contentType: "application/json", body: JSON.stringify({ detail: "Request was throttled." }) });
      });
      await page.getByLabel("Name").fill("Grace Hopper");
      await page.getByLabel("Email").fill("grace@example.com");
      await page.getByLabel("Message").fill("Testing the error states of the form.");
      await page.getByRole("button", { name: /Send message/ }).click();
      await expect(page.getByText("Enter a valid email address.")).toBeVisible();

      await page.getByRole("button", { name: /Send message/ }).click();
      await expect(page.locator("#contact").getByRole("alert")).toContainText("You've sent a few messages already");
    });
  });

  test("direct contact links and copy button work", async ({ page, context, browserName }) => {
    const direct = page.getByRole("complementary", { name: "Direct contact" });
    await expect(direct.getByRole("link", { name: "tahirbacha506@gmail.com" })).toHaveAttribute("href", "mailto:tahirbacha506@gmail.com");
    await expect(direct.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", "https://www.linkedin.com/in/tahir-ali-73319621a/");
    await expect(direct.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/tahir-A-ai");
    if (browserName !== "firefox") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await direct.getByRole("button", { name: "Copy email" }).click();
    await expect(direct.getByRole("button", { name: /Copied/ })).toBeVisible();
  });
});
