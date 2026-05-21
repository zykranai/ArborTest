import type { Locator, Page } from '@playwright/test';
import { smartLocator } from '../locators/strategy.js';

export class TableComponent {
  readonly root: Locator;

  constructor(
    page: Page,
    testId = 'data-table',
  ) {
    this.root = smartLocator(page, { testId });
  }

  row(index: number): Locator {
    return this.root.locator('tbody tr').nth(index);
  }

  cell(rowIndex: number, columnName: string): Locator {
    return this.row(rowIndex).getByRole('cell', { name: columnName });
  }

  async rowCount(): Promise<number> {
    return this.root.locator('tbody tr').count();
  }

  async sortBy(columnName: string): Promise<void> {
    await this.root.getByRole('columnheader', { name: columnName }).click();
  }
}
