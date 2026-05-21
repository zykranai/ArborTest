import type { Page } from '@playwright/test';
import { BasePage } from '../../src/framework/pages/base.page.js';

export class PlaywrightDocsPage extends BasePage {
  readonly path = '/';

  constructor(page: Page) {
    super(page);
  }

  getStartedLink() {
    return this.page.getByRole('link', { name: 'Get started' });
  }

  async navigateToInstallation(): Promise<void> {
    await this.actions.click(this.getStartedLink(), {
      description: 'Click Get started',
    });
    await this.page.getByRole('heading', { name: 'Installation' }).waitFor();
  }
}
