import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createChildLogger } from '../core/logger.js';

const log = createChildLogger({ module: 'allure-bridge' });

/**
 * Utilities for Allure report integration.
 * Primary reporting is configured in playwright.config.ts via allure-playwright reporter.
 */
export const ALLURE_RESULTS_DIR = join(process.cwd(), 'reports', 'allure-results');
export const ALLURE_REPORT_DIR = join(process.cwd(), 'reports', 'allure-report');

export function hasAllureResults(): boolean {
  return existsSync(ALLURE_RESULTS_DIR);
}

export function getAllureGenerateCommand(): string {
  return `allure generate ${ALLURE_RESULTS_DIR} -o ${ALLURE_REPORT_DIR} --clean`;
}

export function logAllureStatus(): void {
  if (hasAllureResults()) {
    log.info({ dir: ALLURE_RESULTS_DIR }, 'Allure results available — run pnpm report:allure');
  } else {
    log.warn('No Allure results found. Run tests first.');
  }
}
