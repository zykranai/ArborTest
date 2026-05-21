import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

dotenv.config({ path: resolve(process.cwd(), `.env.${process.env.TEST_ENV ?? 'dev'}`) });
dotenv.config();

const envName = process.env.TEST_ENV ?? 'dev';
const envConfigPath = resolve(process.cwd(), 'config/environments', `${envName}.json`);
const envConfig = existsSync(envConfigPath)
  ? (JSON.parse(readFileSync(envConfigPath, 'utf-8')) as { baseUrl?: string })
  : {};

const baseURL = process.env.BASE_URL ?? envConfig.baseUrl ?? 'https://playwright.dev';
const isCI = !!process.env.CI;
const isHeaded = process.env.HEADED === 'true';
const retries = Number(process.env.TEST_RETRIES ?? (isCI ? 2 : 0));
const workers = process.env.TEST_WORKERS ? Number(process.env.TEST_WORKERS) : isCI ? 4 : undefined;

function loadQuarantinePatterns(): RegExp[] {
  const path = resolve(process.cwd(), 'config/quarantine.json');
  if (!existsSync(path)) return [];
  const data = JSON.parse(readFileSync(path, 'utf-8')) as { tests?: string[] };
  return (data.tests ?? []).map((t) => new RegExp(t));
}

const quarantinePatterns = process.env.RUN_QUARANTINE === 'true' ? [] : loadQuarantinePatterns();
const grepInvert = quarantinePatterns.length > 0 ? quarantinePatterns : undefined;

export default defineConfig({
  testDir: './tests',
  testMatch: ['**/*.spec.ts', '**/compiled/**/*.spec.ts'],
  fullyParallel: true,
  forbidOnly: isCI,
  retries,
  workers,
  timeout: Number(process.env.TEST_TIMEOUT ?? 60_000),
  globalTimeout: Number(process.env.GLOBAL_TIMEOUT ?? 600_000),
  expect: { timeout: Number(process.env.ASSERT_TIMEOUT ?? 10_000) },

  grep: process.env.TEST_TAGS ? new RegExp(process.env.TEST_TAGS) : undefined,
  grepInvert,

  globalSetup: resolve('./tests/global-setup.ts'),
  globalTeardown: resolve('./tests/global-teardown.ts'),

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/playwright-html', open: 'never' }],
    ['allure-playwright', { outputFolder: 'reports/allure-results' }],
    ['./src/reporting/ai-trace-reporter.ts', { outputDir: 'reports/ai-traces' }],
    ['./src/reporting/flakiness-reporter.ts', { outputFile: 'reports/flakiness/history.json' }],
    ...(process.env.SLACK_WEBHOOK_URL
      ? [['./src/reporting/slack-reporter.ts', { webhookUrl: process.env.SLACK_WEBHOOK_URL }] as const]
      : []),
  ],

  use: {
    baseURL,
    headless: !isHeaded,
    trace: process.env.TRACE === 'on' ? 'on' : isCI ? 'retain-on-failure' : 'on-first-retry',
    screenshot: process.env.SCREENSHOT === 'on' ? 'on' : 'only-on-failure',
    video: process.env.VIDEO === 'on' ? 'on' : 'retain-on-failure',
    actionTimeout: Number(process.env.ACTION_TIMEOUT ?? 15_000),
    navigationTimeout: Number(process.env.NAVIGATION_TIMEOUT ?? 30_000),
    ignoreHTTPSErrors: process.env.IGNORE_HTTPS_ERRORS === 'true',
    launchOptions: { slowMo: Number(process.env.SLOW_MO ?? 0) },
  },

  projects: [
    // Auth setup — run: pnpm auth:setup (requires credentials in .env)
    { name: 'setup-admin', testMatch: /auth\.setup\.ts/, grep: /@admin/ },
    { name: 'setup-user', testMatch: /auth\.setup\.ts/, grep: /@user/ },
    { name: 'setup-readonly', testMatch: /auth\.setup\.ts/, grep: /@readonly/ },

    // Desktop browsers (no auth dependency — isolated context per test)
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } },

    // Mobile / tablet viewports
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 14'] } },
    { name: 'tablet', use: { ...devices['iPad Pro 11'] } },

    // Role-based authenticated suites (depend on setup projects)
    {
      name: 'chromium-admin',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/admin.json' },
      testMatch: /.*\.admin\.spec\.ts/,
      dependencies: ['setup-admin'],
    },
    {
      name: 'chromium-user',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/user.json' },
      testMatch: /.*\.user\.spec\.ts/,
      dependencies: ['setup-user'],
    },
    {
      name: 'chromium-readonly',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/readonly.json' },
      testMatch: /.*\.readonly\.spec\.ts/,
      dependencies: ['setup-readonly'],
    },
  ],

  outputDir: 'test-results',
});
