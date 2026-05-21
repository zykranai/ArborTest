import type { Page } from '@playwright/test';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { scrubPii } from '../security/pii-scrubber.js';

export interface CapturedLog {
  type: 'console' | 'network';
  level?: string;
  message?: string;
  url?: string;
  status?: number;
  method?: string;
  timestamp: string;
}

/**
 * Attach browser console + network logs to test output for debugging.
 */
export function attachConsoleAndNetworkCapture(page: Page, testId: string): CapturedLog[] {
  const logs: CapturedLog[] = [];
  const dir = join(process.cwd(), 'test-results', 'logs');

  page.on('console', (msg) => {
    logs.push({
      type: 'console',
      level: msg.type(),
      message: scrubPii(msg.text()),
      timestamp: new Date().toISOString(),
    });
  });

  page.on('response', (response) => {
    if (response.url().includes('api') || response.status() >= 400) {
      logs.push({
        type: 'network',
        url: response.url(),
        status: response.status(),
        method: response.request().method(),
        timestamp: new Date().toISOString(),
      });
    }
  });

  page.on('close', () => {
    if (logs.length === 0) return;
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${testId}-browser-logs.json`), JSON.stringify(logs, null, 2));
  });

  return logs;
}
