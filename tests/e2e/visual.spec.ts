import { test, expect } from '../fixtures/test-fixture.js';

test.describe('Visual Regression', () => {
  test('homepage matches snapshot @regression @visual', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveScreenshot('homepage.png', {
      maxDiffPixelRatio: 0.02,
      mask: [page.locator('footer')],
    });
  });
});
