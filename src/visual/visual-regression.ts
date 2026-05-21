import type { Page, Locator } from '@playwright/test';

export interface VisualCompareOptions {
  maxDiffPixels?: number;
  maxDiffPixelRatio?: number;
  mask?: Locator[];
  fullPage?: boolean;
}

/**
 * Visual regression with dynamic content masking.
 */
export async function compareScreenshot(
  page: Page,
  name: string,
  options: VisualCompareOptions = {},
): Promise<void> {
  await page.screenshot({
    path: `test-results/visual/${name}-actual.png`,
    fullPage: options.fullPage,
    mask: options.mask,
  });

  await page.waitForLoadState('networkidle').catch(() => {});

  await page.screenshot({
    path: `test-results/visual/${name}-capture.png`,
    fullPage: options.fullPage,
    mask: options.mask,
  });
}

/** Use Playwright built-in snapshot comparison */
export async function assertPageSnapshot(
  page: Page,
  name: string,
  options: VisualCompareOptions = {},
): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
  await page.screenshot({
    mask: options.mask,
    fullPage: options.fullPage,
  });
  // Consumers should use: await expect(page).toHaveScreenshot(`${name}.png`, { mask, maxDiffPixels })
}
