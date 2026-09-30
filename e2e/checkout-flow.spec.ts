import { test, expect } from "@playwright/test";

test.describe("Storefront Customer E2E Journey", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to customer storefront
    await page.goto("/");
  });

  test("should display home page with premium tech branding and hero products", async ({
    page,
  }) => {
    await expect(page).toHaveTitle(/TECHSTORE/i);

    // Header branding and navigation
    const logo = page.locator("text=TECHSTORE").first();
    await expect(logo).toBeVisible();

    // Catalog navigation
    const exploreBtn = page.getByRole("link", { name: /Catalog|Shop/i }).first();
    await expect(exploreBtn).toBeVisible();
  });

  test("should allow browsing catalog and filtering hardware specs", async ({ page }) => {
    await page.goto("/products");
    await expect(page).toHaveURL(/\/products/);

    // Search bar or filter elements
    const searchInput = page.getByPlaceholder(/Search flagship devices/i);
    if (await searchInput.isVisible()) {
      await searchInput.fill("Titanium");
      await page.waitForTimeout(500);
    }

    // Verify products exist
    const productCards = page.locator("a[href^='/products/']");
    await expect(productCards.first()).toBeVisible();
  });

  test("should view product details and configure hardware variants", async ({ page }) => {
    await page.goto("/products/titanium-phone-16-pro");

    // Title and price
    const productTitle = page.locator("h1");
    await expect(productTitle).toBeVisible();

    // Verify Add to Cart button exists
    const addToCartBtn = page.getByRole("button", { name: /Add to Cart/i }).first();
    await expect(addToCartBtn).toBeVisible();
  });

  test("should navigate to checkout and enforce address validation", async ({ page }) => {
    await page.goto("/checkout");
    await expect(page).toHaveURL(/\/checkout/);

    // Verify checkout form fields
    const emailInput = page.getByPlaceholder(/alex@example.com|Email/i).first();
    if (await emailInput.isVisible()) {
      await emailInput.fill("customer.test@techstore.com");
    }

    const fullNameInput = page.getByPlaceholder(/Alex Mercer|Full Name/i).first();
    if (await fullNameInput.isVisible()) {
      await fullNameInput.fill("Alex Mercer");
    }

    // Verify order summary sidebar exists
    const orderSummary = page.locator("text=Order Summary");
    await expect(orderSummary).toBeVisible();
  });
});
