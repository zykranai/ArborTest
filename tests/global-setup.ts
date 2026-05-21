import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export default async function globalSetup(): Promise<void> {
  const dirs = [
    '.auth',
    'reports/flakiness',
    'reports/ai-traces',
    'test-results/logs',
    'test-results/visual',
  ];

  for (const dir of dirs) {
    const path = resolve(process.cwd(), dir);
    if (!existsSync(path)) mkdirSync(path, { recursive: true });
  }

  console.log(`[global-setup] Environment: ${process.env.TEST_ENV ?? 'dev'}`);
  console.log(`[global-setup] Base URL: ${process.env.BASE_URL ?? '(from config)'}`);
}
