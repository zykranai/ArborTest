import { mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Browser, BrowserContext, Page } from '@playwright/test';
import { createChildLogger } from '../core/logger.js';
import { loadEnvironment } from '../data/env-loader.js';

const log = createChildLogger({ module: 'auth' });

export type AuthRole = 'admin' | 'user' | 'readonly';

const ROLE_ENV_MAP: Record<AuthRole, { user: string; pass: string }> = {
  admin: { user: 'ADMIN_USERNAME', pass: 'ADMIN_PASSWORD' },
  user: { user: 'USER_USERNAME', pass: 'USER_PASSWORD' },
  readonly: { user: 'READONLY_USERNAME', pass: 'READONLY_PASSWORD' },
};

export function getStorageStatePath(role: AuthRole): string {
  return resolve(process.cwd(), '.auth', `${role}.json`);
}

export function hasCredentials(role: AuthRole): boolean {
  const keys = ROLE_ENV_MAP[role];
  return Boolean(process.env[keys.user] && process.env[keys.pass]);
}

/**
 * Authenticate via UI and persist storage state for reuse across tests.
 */
export async function saveStorageState(
  browser: Browser,
  role: AuthRole,
  loginFn: (page: Page) => Promise<void>,
): Promise<string> {
  if (!hasCredentials(role)) {
    log.warn({ role }, 'Skipping auth — credentials not configured');
    return '';
  }

  const statePath = getStorageStatePath(role);
  mkdirSync(dirname(statePath), { recursive: true });

  const env = loadEnvironment();
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto(env.baseUrl);
    await loginFn(page);
    await context.storageState({ path: statePath });
    log.info({ role, statePath }, 'Storage state saved');
    return statePath;
  } finally {
    await context.close();
  }
}

/**
 * Inject Authorization header for API calls using saved token.
 */
export function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export function storageStateExists(role: AuthRole): boolean {
  return existsSync(getStorageStatePath(role));
}
