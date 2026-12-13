import { test, expect } from "@playwright/test";

test.describe("QR generation", () => {
  test("home page generator: URL QR -> preview -> download", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /free qr code generator/i })).toBeVisible();

    // Website is the default type, so the URL field is ready immediately.
    await expect(page.getByRole("radio", { name: "Website" })).toBeChecked();
    await page.getByLabel("Website URL").fill("https://example.com/test-page");

    const preview = page.getByRole("img", { name: "Generated QR code" });
    await expect(preview.locator("canvas")).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "PNG" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^qrforge-url-\d{4}-\d{2}-\d{2}\.png$/);
  });

  test("the generator page loads with no account or redirect", async ({ page }) => {
    await page.goto("/create");
    await expect(page).toHaveURL(/\/create$/);
    await expect(page.getByRole("heading", { name: "Create a QR code" })).toBeVisible();
  });

  test("switching type updates the URL so it can be shared", async ({ page }) => {
    await page.goto("/create");
    await page.getByText("Wi-Fi", { exact: true }).click();
    await expect(page).toHaveURL(/type=wifi/);
    await expect(page.getByLabel("Network name (SSID)")).toBeVisible();
  });

  test("rejects a javascript: URL with a clear inline error, not a generated code", async ({ page }) => {
    await page.goto("/create?type=url");
    await page.getByLabel("Website URL").fill("javascript:alert(1)");

    await expect(page.getByText(/aren't supported/i)).toBeVisible();
    await expect(page.getByRole("img", { name: "Generated QR code" }).locator("canvas")).toHaveCount(0);
  });

  test("adds a frame with custom text and downloads it as SVG", async ({ page }) => {
    await page.goto("/create?type=url");
    await page.getByLabel("Website URL").fill("https://example.com");
    await page.getByRole("radio", { name: "Label below" }).check({ force: true });
    await page.getByLabel("Frame text").fill("SCAN FOR MENU");

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "SVG", exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.svg$/);
    const svg = await (await download.createReadStream()).toArray();
    expect(Buffer.concat(svg).toString()).toContain("SCAN FOR MENU");
  });

  test("applies a template with one click", async ({ page }) => {
    await page.goto("/create?type=url");
    await page.getByLabel("Website URL").fill("https://example.com");
    const template = page.getByRole("button", { name: "Template: Scan me" });
    await template.click();
    await expect(template).toHaveAttribute("aria-pressed", "true");
  });

  test("supports Wi-Fi, vCard, and location QR content end to end", async ({ page }) => {
    await page.goto("/create?type=wifi");
    await page.getByLabel("Network name (SSID)").fill("Test Network");
    await page.getByLabel("Password").fill("password123");
    await expect(page.getByRole("img", { name: "Generated QR code" }).locator("canvas")).toBeVisible();

    await page.goto("/create?type=vcard");
    await page.getByLabel("First name").fill("Jane");
    await page.getByLabel("Last name").fill("Doe");
    await expect(page.getByRole("img", { name: "Generated QR code" }).locator("canvas")).toBeVisible();

    await page.goto("/create?type=location");
    await page.getByLabel("Latitude").fill("40.7128");
    await page.getByLabel("Longitude").fill("-74.0060");
    await expect(page.getByRole("img", { name: "Generated QR code" }).locator("canvas")).toBeVisible();
  });

  test("warns when the chosen colors are too low-contrast to scan", async ({ page }) => {
    await page.goto("/create?type=url");
    await page.getByLabel("Website URL").fill("https://example.com");
    await page.locator("#qr-fg-color").fill("#eeeeee");
    await expect(page.getByRole("status")).toContainText(/won't scan/i);
  });
});
