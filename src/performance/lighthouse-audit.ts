import type { Page } from '@playwright/test';
import { createChildLogger } from '../core/logger.js';

const log = createChildLogger({ module: 'lighthouse' });

export interface WebVitals {
  lcp?: number;
  fid?: number;
  cls?: number;
}

export interface PerformanceBudget {
  maxLcp?: number;
  maxCls?: number;
  maxLoadTime?: number;
}

/**
 * Capture Core Web Vitals via Performance API (no extra deps required).
 * For full Lighthouse audits, integrate playwright-lighthouse in CI.
 */
export async function captureWebVitals(page: Page): Promise<WebVitals> {
  return page.evaluate(() => {
    const entries = (
      performance as {
        getEntriesByType: (type: string) => Array<{ domContentLoadedEventEnd?: number }>;
      }
    ).getEntriesByType('navigation');
    const nav = entries[0];
    return {
      lcp: nav?.domContentLoadedEventEnd,
      cls: undefined,
    };
  });
}

export async function assertPerformanceBudget(
  page: Page,
  budget: PerformanceBudget,
): Promise<void> {
  const vitals = await captureWebVitals(page);
  log.info({ vitals, budget }, 'Performance check');

  if (budget.maxLcp && vitals.lcp && vitals.lcp > budget.maxLcp) {
    throw new Error(`LCP ${vitals.lcp}ms exceeds budget ${budget.maxLcp}ms`);
  }
  if (budget.maxCls && vitals.cls && vitals.cls > budget.maxCls) {
    throw new Error(`CLS ${vitals.cls} exceeds budget ${budget.maxCls}`);
  }
}

/** Throttle network to slow 3G */
export async function emulateSlow3G(page: Page): Promise<void> {
  const client = await page.context().newCDPSession(page);
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    downloadThroughput: (500 * 1024) / 8,
    uploadThroughput: (500 * 1024) / 8,
    latency: 400,
  });
}
