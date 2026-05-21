import { test, expect } from '../fixtures/test-fixture.js';

test.describe('API-first setup pattern', () => {
  test('API health check before UI @smoke', async ({ api, page }) => {
    // Prefer API for setup — example against playwright.dev
    const response = await api.get('/');
    expect(response.status()).toBeLessThan(500);

    await page.goto('/');
    await expect(page).toHaveTitle(/Playwright/);
  });

  test('factory generates isolated user per test @regression', async ({ testUser }) => {
    expect(testUser.email).toContain('@');
    expect(testUser.id).toBeTruthy();
  });
});
