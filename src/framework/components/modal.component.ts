import type { Locator, Page } from '@playwright/test';
import { smartLocator } from '../locators/strategy.js';
import { ActionWrapper } from '../actions/action-wrapper.js';

export class ModalComponent {
  private actions: ActionWrapper;
  readonly dialog: Locator;

  constructor(
    private page: Page,
    private testId = 'modal',
  ) {
    this.actions = new ActionWrapper(page);
    this.dialog = smartLocator(page, { testId: this.testId });
  }

  async waitForOpen(): Promise<void> {
    await this.dialog.waitFor({ state: 'visible' });
  }

  async close(): Promise<void> {
    const closeBtn = smartLocator(this.page, {
      testId: `${this.testId}-close`,
      role: { type: 'role', role: 'button', options: { name: /close|dismiss|cancel/i } },
    });
    await this.actions.click(closeBtn, { description: 'Close modal' });
    await this.dialog.waitFor({ state: 'hidden' });
  }

  async confirm(): Promise<void> {
    const confirmBtn = smartLocator(this.page, {
      role: { type: 'role', role: 'button', options: { name: /confirm|ok|yes|save/i } },
    });
    await this.actions.click(confirmBtn, { description: 'Confirm modal' });
  }
}
