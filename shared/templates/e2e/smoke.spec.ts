import { expect, test } from "@playwright/test";

const API_URL = process.env.E2E_API_URL ?? "http://127.0.0.1:<API_PORT>";
const WEB_URL = process.env.E2E_WEB_URL ?? "http://localhost:<WEB_PORT>";
const ADMIN_URL = process.env.E2E_ADMIN_URL ?? "http://localhost:<ADMIN_PORT>";

test.describe("<PROJECT_NAME> smoke E2E", () => {
  test("API health returns contract payload and request id", async ({ request }) => {
    const res = await request.get(`${API_URL}/api/v1/health`);
    expect(res.status()).toBe(200);
    expect(res.headers()["x-request-id"]).toBeTruthy();
    const body = (await res.json()) as { status: string };
    expect(body.status).toBe("ok");
  });

  test("Web renders with zero console/page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto(WEB_URL);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("Admin renders with zero console/page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto(ADMIN_URL);
    await expect(page.locator("aside")).toBeVisible();
    expect(errors).toEqual([]);
  });
});
