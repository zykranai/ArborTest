import { test } from '../fixtures/test-fixture.js';
import { captureWebVitals, assertPerformanceBudget } from '../../src/performance/lighthouse-audit.js';

test.describe('Performance', () => {
  test('homepage meets performance budget @slow', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');

    const vitals = await captureWebVitals(page);
    test.info().annotations.push({ type: 'web-vitals', description: JSON.stringify(vitals) });

    await assertPerformanceBudget(page, {
      maxLcp: 4000,
      maxCls: 0.25,
    });
  });
});
