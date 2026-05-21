import { test as setup } from '@playwright/test';
import { hasCredentials, saveStorageState } from '../src/auth/auth-manager.js';
import { loadEnvironment } from '../src/data/env-loader.js';

const env = loadEnvironment();

setup('authenticate as admin @admin', { tag: '@admin' }, async ({ browser }, testInfo) => {
  if (!hasCredentials('admin')) {
    testInfo.skip(true, 'ADMIN_USERNAME/ADMIN_PASSWORD not set');
    return;
  }
  await saveStorageState(browser, 'admin', async (page) => {
    // Customize for your app's login flow
    await page.goto(`${env.baseUrl}/login`);
    await page.getByLabel(/username|email/i).fill(process.env.ADMIN_USERNAME!);
    await page.getByLabel(/password/i).fill(process.env.ADMIN_PASSWORD!);
    await page.getByRole('button', { name: /log\s*in|sign\s*in/i }).click();
    await page.waitForURL(/dashboard|home/i, { timeout: 30_000 }).catch(() => {});
  });
});

setup('authenticate as user @user', { tag: '@user' }, async ({ browser }, testInfo) => {
  if (!hasCredentials('user')) {
    testInfo.skip(true, 'USER_USERNAME/USER_PASSWORD not set');
    return;
  }
  await saveStorageState(browser, 'user', async (page) => {
    await page.goto(`${env.baseUrl}/login`);
    await page.getByLabel(/username|email/i).fill(process.env.USER_USERNAME!);
    await page.getByLabel(/password/i).fill(process.env.USER_PASSWORD!);
    await page.getByRole('button', { name: /log\s*in|sign\s*in/i }).click();
  });
});

setup('authenticate as readonly @readonly', { tag: '@readonly' }, async ({ browser }, testInfo) => {
  if (!hasCredentials('readonly')) {
    testInfo.skip(true, 'READONLY credentials not set');
    return;
  }
  await saveStorageState(browser, 'readonly', async (page) => {
    await page.goto(`${env.baseUrl}/login`);
    await page.getByLabel(/username|email/i).fill(process.env.READONLY_USERNAME!);
    await page.getByLabel(/password/i).fill(process.env.READONLY_PASSWORD!);
    await page.getByRole('button', { name: /log\s*in|sign\s*in/i }).click();
  });
});
