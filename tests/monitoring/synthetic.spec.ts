/**
 * Synthetic monitoring subset — run against production mirror on a schedule.
 * Wire to Checkly/Datadog/New Relic by running this spec every 5-15 min in CI.
 *
 * Cron example (GitHub Actions): .github/workflows/synthetic.yml
 */
import { test, expect } from '../fixtures/test-fixture.js';

test.describe('Production Synthetic @critical-path', () => {
  test.beforeEach(({ }, testInfo) => {
    if (!process.env.SYNTHETIC_MONITORING) {
      testInfo.skip(true, 'Set SYNTHETIC_MONITORING=true to run');
    }
  });

  test('critical path — homepage loads', async ({ page, env }) => {
    await page.goto(env.baseUrl);
    await expect(page).toHaveTitle(/./);
    const response = await page.waitForResponse((r) => r.status() < 500, { timeout: 30_000 }).catch(() => null);
    expect(response).toBeTruthy();
  });
});
