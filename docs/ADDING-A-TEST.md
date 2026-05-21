# How to Add a Test

## 1. Page Object

```typescript
// tests/pages/checkout.page.ts
import { BasePage } from '../../src/framework/pages/base.page.js';

export class CheckoutPage extends BasePage {
  readonly path = '/checkout';

  submitButton() {
    return this.page.getByTestId('checkout-submit');
  }
}
```

## 2. Test spec

```typescript
// tests/e2e/checkout.spec.ts
import { test, expect } from '../fixtures/test-fixture.js';
import { CheckoutPage } from '../pages/checkout.page.js';

test.describe('Checkout', () => {
  test('completes order @smoke @critical-path', async ({ page, api, testUser }) => {
    // API setup (fast)
    await api.post('/users', testUser);

    const checkout = new CheckoutPage(page);
    await checkout.open();
    await checkout.actions.click(checkout.submitButton());
    await expect(page.getByText('Order confirmed')).toBeVisible();
  });
});
```

## 3. Tags

| Tag | When to use |
|-----|-------------|
| `@smoke` | PR pipeline, < 5 min |
| `@regression` | Nightly full suite |
| `@critical-path` | Synthetic monitoring |
| `@slow` | Performance / heavy tests |
| `@a11y` | Accessibility |
| `@visual` | Screenshot comparison |

## 4. Run subset

```bash
pnpm test:smoke
pnpm exec playwright test --grep "Checkout"
```
