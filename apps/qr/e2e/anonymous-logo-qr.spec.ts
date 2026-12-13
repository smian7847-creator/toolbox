import path from "node:path";
import { test, expect } from "@playwright/test";

const VALID_LOGO = path.join(__dirname, "fixtures", "logo.png");
const INVALID_LOGO = path.join(__dirname, "fixtures", "not-an-image.png");

test.describe("Logo QR generation", () => {
  test("upload PNG logo -> preview updates -> download", async ({ page }) => {
    await page.goto("/create?type=url");
    await page.getByLabel("Website URL").fill("https://example.com");
    await expect(page.getByRole("img", { name: "Generated QR code" }).locator("canvas")).toBeVisible();

    await page.locator("#qr-logo-upload").setInputFiles(VALID_LOGO);

    // Once a logo is accepted, the panel switches to size/background controls
    // and shows the enforced-error-correction note.
    await expect(page.getByLabel("Logo size")).toBeVisible();
    await expect(page.getByText(/error correction is set to at least/i)).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "PNG" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^qrforge-url-\d{4}-\d{2}-\d{2}\.png$/);
  });

  test("rejects a file that isn't really an image, even with a .png name", async ({ page }) => {
    await page.goto("/create?type=url");
    await page.getByLabel("Website URL").fill("https://example.com");

    await page.locator("#qr-logo-upload").setInputFiles(INVALID_LOGO);

    await expect(page.getByText(/couldn't be read as a valid image/i)).toBeVisible();
    // No logo controls should appear for a rejected file.
    await expect(page.getByLabel("Logo size")).toHaveCount(0);
  });

  test("removing a logo drops the size/background controls", async ({ page }) => {
    await page.goto("/create?type=url");
    await page.getByLabel("Website URL").fill("https://example.com");
    await page.locator("#qr-logo-upload").setInputFiles(VALID_LOGO);
    await expect(page.getByLabel("Logo size")).toBeVisible();

    await page.getByRole("button", { name: /remove/i }).click();

    await expect(page.getByLabel("Logo size")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Upload logo" })).toBeVisible();
  });
});
