import type { Locator, Page } from '@playwright/test';
import { createChildLogger } from '../../core/logger.js';

const log = createChildLogger({ module: 'actions' });

export interface ActionOptions {
  retries?: number;
  screenshotOnFail?: boolean;
  description?: string;
}

/**
 * Wraps Playwright actions with logging, retries, and failure screenshots.
 * Never uses hard sleeps — relies on Playwright auto-waiting.
 */
export class ActionWrapper {
  constructor(
    private page: Page,
    private defaultRetries = 1,
  ) {}

  async click(locator: Locator, options: ActionOptions = {}): Promise<void> {
    await this.execute(() => locator.click(), {
      ...options,
      description: options.description ?? 'click',
    });
  }

  async fill(locator: Locator, value: string, options: ActionOptions = {}): Promise<void> {
    await this.execute(() => locator.fill(value), {
      ...options,
      description: options.description ?? `fill: ${value}`,
    });
  }

  async navigate(path: string, options: ActionOptions = {}): Promise<void> {
    await this.execute(
      async () => {
        await this.page.goto(path);
      },
      { ...options, description: options.description ?? `navigate: ${path}` },
    );
  }

  async press(locator: Locator, key: string, options: ActionOptions = {}): Promise<void> {
    await this.execute(() => locator.press(key), {
      ...options,
      description: options.description ?? `press: ${key}`,
    });
  }

  private async execute(fn: () => Promise<void>, options: ActionOptions): Promise<void> {
    const retries = options.retries ?? this.defaultRetries;
    const desc = options.description ?? 'action';

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        log.debug({ desc, attempt }, 'Executing action');
        await fn();
        return;
      } catch (err) {
        const isLast = attempt === retries;
        log.warn({ desc, attempt, err }, 'Action failed');

        if (options.screenshotOnFail !== false && isLast) {
          const path = `test-results/action-fail-${Date.now()}.png`;
          await this.page.screenshot({ path, fullPage: true }).catch(() => {});
          log.info({ path }, 'Failure screenshot captured');
        }

        if (isLast) throw err;
      }
    }
  }
}
