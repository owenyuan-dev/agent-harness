import { expect, type Page, test } from "@playwright/test";

const API_URL = process.env.E2E_API_URL ?? "http://127.0.0.1:<API_PORT>";
const WEB_URL = process.env.E2E_WEB_URL ?? "http://localhost:<WEB_PORT>";
const ADMIN_URL = process.env.E2E_ADMIN_URL ?? "http://localhost:<ADMIN_PORT>";

const EXPECTED_ANON_AUTH_PROBE = /\/api\/v1\/auth\/(me|refresh)(\?|$)/;
const CHROMIUM_401_LOG =
  "Failed to load resource: the server responded with a status of 401 (Unauthorized)";

/**
 * 匿名冷启动守卫：允许 HttpOnly Cookie 探测接口 /auth/me 与 /auth/refresh 返回 401，
 * 严禁任何 pageerror、5xx、其他接口 4xx 或业务 console.error。
 */
function attachAnonymousSmokeGuard(page: Page): () => void {
  const unexpectedErrors: string[] = [];
  let expectedAuth401Count = 0;
  let observed401ConsoleCount = 0;

  page.on("pageerror", (err) => unexpectedErrors.push(`pageerror: ${err.message}`));
  page.on("response", (res) => {
    if (res.status() >= 400) {
      if (res.status() === 401 && EXPECTED_ANON_AUTH_PROBE.test(res.url())) {
        expectedAuth401Count += 1;
      } else {
        unexpectedErrors.push(`HTTP ${res.status()} ${res.url()}`);
      }
    }
  });
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    if (msg.text() === CHROMIUM_401_LOG) {
      observed401ConsoleCount += 1;
      return;
    }
    unexpectedErrors.push(`console.error: ${msg.text()}`);
  });

  return () => {
    expect(observed401ConsoleCount).toBeLessThanOrEqual(expectedAuth401Count);
    expect(unexpectedErrors).toEqual([]);
  };
}

async function assertNoHorizontalOverflow(page: Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
}

test.describe("<PROJECT_NAME> smoke E2E", () => {
  test("API health returns contract payload and request id", async ({ request }) => {
    const res = await request.get(`${API_URL}/api/v1/health`);
    expect(res.status()).toBe(200);
    expect(res.headers()["x-request-id"]).toBeTruthy();
    const body = (await res.json()) as { status: string };
    expect(body.status).toBe("ok");
  });

  test("Web renders with zero unexpected console errors and no overflow", async ({ page }) => {
    const assertClean = attachAnonymousSmokeGuard(page);
    await page.goto(WEB_URL);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();
    await assertNoHorizontalOverflow(page);
    assertClean();
  });

  test("Admin renders with zero unexpected console errors and no overflow", async ({ page }) => {
    const assertClean = attachAnonymousSmokeGuard(page);
    await page.goto(ADMIN_URL);
    await expect(page.locator("form, aside").first()).toBeVisible();
    await assertNoHorizontalOverflow(page);
    assertClean();
  });
});
