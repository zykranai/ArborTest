import type { Page } from '@playwright/test';
import { ActionWrapper } from '../actions/action-wrapper.js';

/**
 * Base Page Object — all page objects extend this.
 */
export abstract class BasePage {
  readonly actions: ActionWrapper;
  abstract readonly path: string;

  constructor(protected readonly page: Page) {
    this.actions = new ActionWrapper(page);
  }

  async open(): Promise<void> {
    await this.actions.navigate(this.path);
    await this.waitForReady();
  }

  /** Override in subclasses to wait for page-specific ready state */
  async waitForReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async screenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `test-results/${name}.png`, fullPage: true });
  }
}
