import type { Locator, Page } from '@playwright/test';

/**
 * Locator hierarchy (most stable → least stable):
 * 1. getByTestId  — requires data-testid convention with dev team
 * 2. getByRole    — accessibility-first
 * 3. getByLabel / getByPlaceholder
 * 4. getByText (exact)
 * 5. CSS (scoped)
 * 6. XPath (last resort)
 */
export type LocatorStrategy =
  | { type: 'testId'; value: string }
  | { type: 'role'; role: Parameters<Page['getByRole']>[0]; options?: Parameters<Page['getByRole']>[1] }
  | { type: 'label'; value: string; exact?: boolean }
  | { type: 'placeholder'; value: string }
  | { type: 'text'; value: string; exact?: boolean }
  | { type: 'css'; value: string }
  | { type: 'xpath'; value: string };

export function resolveLocator(page: Page, strategy: LocatorStrategy): Locator {
  switch (strategy.type) {
    case 'testId':
      return page.getByTestId(strategy.value);
    case 'role':
      return page.getByRole(strategy.role, strategy.options);
    case 'label':
      return page.getByLabel(strategy.value, { exact: strategy.exact });
    case 'placeholder':
      return page.getByPlaceholder(strategy.value);
    case 'text':
      return page.getByText(strategy.value, { exact: strategy.exact });
    case 'css':
      return page.locator(strategy.value);
    case 'xpath':
      return page.locator(`xpath=${strategy.value}`);
    default:
      throw new Error(`Unknown locator strategy`);
  }
}

/** Prefer test-id, fall back through hierarchy */
export function smartLocator(
  page: Page,
  options: {
    testId?: string;
    role?: LocatorStrategy & { type: 'role' };
    label?: string;
    text?: string;
    css?: string;
  },
): Locator {
  if (options.testId) return page.getByTestId(options.testId);
  if (options.role) return resolveLocator(page, options.role);
  if (options.label) return page.getByLabel(options.label);
  if (options.text) return page.getByText(options.text);
  if (options.css) return page.locator(options.css);
  throw new Error('No valid locator strategy provided');
}
