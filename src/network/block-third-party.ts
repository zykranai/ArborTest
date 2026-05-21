import type { Page, Route } from '@playwright/test';

const BLOCKED_PATTERNS = [
  /google-analytics\.com/,
  /googletagmanager\.com/,
  /facebook\.net/,
  /hotjar\.com/,
  /intercom\.io/,
  /segment\.io/,
  /doubleclick\.net/,
  /ads\./,
  /analytics/,
];

const BLOCKED_RESOURCE_TYPES = new Set(['media', 'font']);

/**
 * Block flaky third-party requests (analytics, ads, chat widgets).
 */
export async function blockThirdPartyRequests(page: Page): Promise<void> {
  await page.route('**/*', async (route: Route) => {
    const url = route.request().url();
    const type = route.request().resourceType();

    if (BLOCKED_PATTERNS.some((p) => p.test(url)) || BLOCKED_RESOURCE_TYPES.has(type)) {
      await route.abort();
      return;
    }
    await route.continue();
  });
}

/** Mock API responses for unstable endpoints */
export async function mockApi(
  page: Page,
  urlPattern: string | RegExp,
  response: { status?: number; body: unknown },
): Promise<void> {
  await page.route(urlPattern, async (route) => {
    await route.fulfill({
      status: response.status ?? 200,
      contentType: 'application/json',
      body: JSON.stringify(response.body),
    });
  });
}
