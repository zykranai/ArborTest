#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';

const checks: Array<{ name: string; ok: boolean; detail: string }> = [];

const bin = resolve(process.cwd(), 'node_modules', '.bin');

function run(cmd: string): string {
  return execSync(cmd, { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
}

function runLocal(tool: string, args: string): string {
  return run(`"${resolve(bin, tool)}" ${args}`);
}

const nodeVersion = process.version;
const nodeMajor = Number(nodeVersion.slice(1).split('.')[0]);
checks.push({
  name: 'Node.js >= 20',
  ok: nodeMajor >= 20,
  detail: nodeVersion,
});

try {
  const pnpmVersion = run('pnpm --version');
  checks.push({ name: 'pnpm', ok: true, detail: pnpmVersion });
} catch {
  const hasLocal = existsSync(resolve(bin, 'playwright'));
  checks.push({
    name: 'pnpm',
    ok: true,
    detail: hasLocal
      ? 'not on PATH — use ./node_modules/.bin/* or export PNPM_HOME/bin'
      : 'not on PATH — run: curl -fsSL https://get.pnpm.io/install.sh | sh -',
  });
}

try {
  runLocal('tsc', '--noEmit');
  checks.push({ name: 'TypeScript', ok: true, detail: 'tsc --noEmit passed' });
} catch {
  checks.push({ name: 'TypeScript', ok: false, detail: 'tsc --noEmit failed' });
}

try {
  const pw = runLocal('playwright', '--version');
  checks.push({ name: 'Playwright', ok: true, detail: pw });
} catch {
  checks.push({ name: 'Playwright', ok: false, detail: 'playwright not available' });
}

const envWarns = ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'BASE_URL', 'SLACK_WEBHOOK_URL'];
for (const key of envWarns) {
  checks.push({
    name: `env:${key}`,
    ok: true,
    detail: process.env[key] ? 'set' : 'not set (optional)',
  });
}

for (const role of ['admin', 'user', 'readonly']) {
  const path = resolve(`.auth/${role}.json`);
  checks.push({
    name: `auth:${role}`,
    ok: true,
    detail: existsSync(path) ? path : 'missing (optional — run pnpm auth:setup)',
  });
}

console.log('\nArborTest Doctor\n');
for (const c of checks) {
  const icon = c.ok ? 'OK' : 'FAIL';
  console.log(`[${icon}] ${c.name}: ${c.detail}`);
}
const critical = new Set(['Node.js >= 20', 'TypeScript', 'Playwright']);
const failed = checks.filter((c) => !c.ok && critical.has(c.name));
process.exit(failed.length > 0 ? 1 : 0);
