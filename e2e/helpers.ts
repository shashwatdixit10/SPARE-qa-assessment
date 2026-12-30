import { expect, type Page } from "@playwright/test";

/** Navigates and fails with a clear reason if bot protection served a challenge. */
export async function open(page: Page, path: string) {
  const response = await page.goto(path);
  if (response?.headers()["cf-mitigated"] === "challenge") {
    throw new Error("BLOCKED: Cloudflare challenged the automated browser. This is not a product failure.");
  }
  return response;
}

export async function expectHomepage(page: Page) {
  await expect(page).toHaveURL("/");
  await expect(page.getByText("Top Products Launching Today", { exact: true })).toBeVisible();
}
