import type { Page } from '@playwright/test';
import { smartLocator } from '../locators/strategy.js';
import { ActionWrapper } from '../actions/action-wrapper.js';

export class DatePickerComponent {
  private actions: ActionWrapper;

  constructor(
    private page: Page,
    private testId = 'date-picker',
  ) {
    this.actions = new ActionWrapper(page);
  }

  async selectDate(isoDate: string): Promise<void> {
    const [year, month, day] = isoDate.split('-');
    const trigger = smartLocator(this.page, { testId: this.testId });
    await this.actions.click(trigger, { description: 'Open date picker' });

    const calendar = smartLocator(this.page, { testId: `${this.testId}-calendar` });
    await calendar.getByRole('button', { name: new RegExp(`^${Number(day)}$`) }).click();
    void year;
    void month;
  }
}
