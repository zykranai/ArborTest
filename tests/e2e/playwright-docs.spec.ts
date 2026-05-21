import { test, expect } from '../fixtures/test-fixture.js';
import { PlaywrightDocsPage } from '../pages/playwright-docs.page.js';

test.describe('Playwright Documentation', () => {
  test(
    'homepage has title and get started link @smoke @critical-path',
    async ({ page }) => {
      const docs = new PlaywrightDocsPage(page);
      await docs.open();
      await expect(page).toHaveTitle(/Playwright/);
      await expect(docs.getStartedLink()).toBeVisible();
    },
  );

  test(
    'get started navigates to installation @smoke @regression',
    async ({ page }) => {
      const docs = new PlaywrightDocsPage(page);
      await docs.open();
      await docs.navigateToInstallation();
      await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
    },
  );
});
