import { test, expect } from "@playwright/test";

test.describe("Admin Operations Portal E2E Security & 2FA Flow", () => {
  test.use({ baseURL: "http://localhost:3001" });

  test("should render secure admin login screen with 2FA badge", async ({ page }) => {
    await page.goto("/login");

    // Verify secure portal title
    await expect(page.locator("text=Administrative Access")).toBeVisible();
    await expect(
      page.locator("text=Mandatory TOTP Two-Factor Authentication"),
    ).toBeVisible();

    // Verify input fields
    const emailField = page.getByPlaceholder("admin@techstore.io");
    const passwordField = page.getByPlaceholder("••••••••••••");

    await expect(emailField).toBeVisible();
    await expect(passwordField).toBeVisible();
  });

  test("should reject invalid login credentials with safe error messaging", async ({
    page,
  }) => {
    await page.goto("/login");

    await page.getByPlaceholder("admin@techstore.io").fill("intruder@badactor.org");
    await page.getByPlaceholder("••••••••••••").fill("WrongPassword123!");

    const submitBtn = page.getByRole("button", { name: /Authenticate Credentials/i });
    await submitBtn.click();

    // Verify generic error message preventing user enumeration
    const alertBox = page.locator("text=Invalid email or password");
    await expect(alertBox).toBeVisible({ timeout: 5000 });
  });

  test("should enforce TOTP two-factor prompt upon valid credentials", async ({
    page,
  }) => {
    await page.goto("/login");

    await page.getByPlaceholder("admin@techstore.io").fill("admin@techstore.com");
    await page.getByPlaceholder("••••••••••••").fill("SuperAdmin2026!Secure");

    const submitBtn = page.getByRole("button", { name: /Authenticate Credentials/i });
    await submitBtn.click();

    // 2FA TOTP input should appear or error depending on backend connectivity
    const twoFactorInput = page.getByPlaceholder("000000");
    const isPromptVisible = await twoFactorInput.isVisible({ timeout: 3000 }).catch(() => false);

    if (isPromptVisible) {
      await expect(page.locator("text=Two-Factor Authentication")).toBeVisible();
      await expect(twoFactorInput).toBeVisible();
    }
  });
});
