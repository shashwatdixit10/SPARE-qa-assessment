import { expect, test } from "@playwright/test";
import { open } from "./helpers";

const storageState = process.env.PLAYWRIGHT_STORAGE_STATE;
const threadUrl = process.env.PLAYWRIGHT_TEST_THREAD_URL;

// The signed-in session applies to this file only, so logged-out specs stay logged out.
test.use({ storageState });

test.describe("Submission and forums (signed in)", () => {
  test.skip(!storageState, "Requires an authenticated test account.");

  test("Submit menu opens the product form, which rejects an invalid URL", async ({ page }) => {
    await open(page, "/");
    await page.getByRole("button", { name: /submit/i }).hover();
    await expect(page.getByText("Start a thread", { exact: true })).toBeVisible();
    await page.getByText("Launch a product", { exact: true }).click();

    await page.getByLabel("Link to the product").fill("https://hello");

    await expect(
      page.getByText("Oops, can't hunt this product. The link provided seems to be invalid."),
    ).toBeVisible();
  });

  test("an empty thread title shows Required", async ({ page }) => {
    await open(page, "/");
    await page.getByRole("button", { name: /submit/i }).hover();
    await page.getByText("Start a thread", { exact: true }).click();
    await expect(page.getByPlaceholder("Title*")).toBeVisible();

    // Title and body stay empty, so nothing should be published.
    await page.getByRole("button", { name: /^submit$/i }).click();

    await expect(page.getByText("Required", { exact: true }).first()).toBeVisible();
  });

  test("cancelling thread deletion keeps the discussion", async ({ page }) => {
    test.skip(!threadUrl, "Requires a disposable test discussion URL.");
    await open(page, threadUrl!);
    const heading = page.getByRole("heading", { level: 1 });
    const title = await heading.innerText();

    // The listener must exist before the click that opens the dialog.
    let dialogMessage = "";
    page.once("dialog", async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.dismiss();
    });

    // Adjust this locator after inspecting the real page.
    await page.getByRole("button", { name: /more|options|actions/i }).click();
    await page.getByText("Delete", { exact: true }).click();

    await expect.poll(() => dialogMessage).toContain("Are you sure you want to delete this discussion?");
    await page.reload();
    await expect(heading).toHaveText(title);
  });
});
