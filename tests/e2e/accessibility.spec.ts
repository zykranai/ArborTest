import { test, expect } from '../fixtures/test-fixture.js';
import { assertNoCriticalViolations } from '../../src/a11y/axe-check.js';

test.describe('Accessibility', () => {
  test('homepage passes axe WCAG AA @regression @a11y', async ({ page }) => {
    await page.goto('/');
    await assertNoCriticalViolations(page, { level: 'AA' });
  });
});
