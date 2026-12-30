
import { test, expect } from "@playwright/test";

test.describe("Homepage and search (logged out)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("homepage displays products and forum threads", async ({ page }) => {
    await expect(page).toHaveURL("https://www.producthunt.com/");

    await expect(
      page.getByText("Top Products Launching Today", { exact: true }).first()
    ).toBeVisible();

    // Trending Forum Threads is a link, not a heading.
    await expect(
      page.getByRole("link", { name: "Trending Forum Threads" })
    ).toBeVisible();

    await expect(
      page.locator('a[href*="/products/"]').first()
    ).toBeVisible();
  });

test("search finds Artificial Intelligence", async ({ page }) => {
  // Open the search panel
  await page.getByRole("textbox", { name: "Search" }).click();

  // Get the expanded search input
  const searchInput = page.getByPlaceholder(
    "Search for products, launches, or people..."
  );

  // Type the search term
  await searchInput.fill("Artificial Intelligence");

  // Verify that the search results contain the term
  await expect(
    page.getByText("Artificial Intelligence", { exact: true }).first()
  ).toBeVisible();
});

  test("sign-in modal shows authentication options", async ({ page }) => {
    await page.getByRole("button", { name: /sign in/i }).first().click();

    await expect(
      page.getByText("Sign up on Product Hunt")
    ).toBeVisible();

    await expect(page.getByText(/sign in with linkedin/i)).toBeVisible();
    await expect(page.getByText(/sign in with github/i)).toBeVisible();
    await expect(page.getByText(/sign in with x/i)).toBeVisible();
  });
});
