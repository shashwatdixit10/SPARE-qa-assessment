import { expect, test } from "@playwright/test";
import { expectHomepage, open } from "./helpers";

test.describe("Browser navigation (logged out)", () => {
  test("reload, open a product, then go Back to the homepage", async ({ page }) => {
    await open(page, "/");
    await page.reload();
    await expectHomepage(page);

    // Click a ranked launch, as a user would, instead of hardcoding one product.
    await page.locator('a[href*="/products/"]').filter({ hasText: /^\s*\d+\./ }).first().click();
    await expect(page).toHaveURL(/\/products\//);

    await page.goBack();
    await expectHomepage(page);
  });

  test("an unknown product returns 404", async ({ page }) => {
    const response = await open(page, "/products/qa-no-such-product-8f3a1c7e");

    expect(response?.status()).toBe(404);
  });
});
