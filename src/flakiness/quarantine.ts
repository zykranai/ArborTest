import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const QUARANTINE_PATH = resolve(process.cwd(), 'config/quarantine.json');

interface QuarantineFile {
  description?: string;
  tests: string[];
}

export function loadQuarantineList(): string[] {
  if (!existsSync(QUARANTINE_PATH)) return [];
  const data = JSON.parse(readFileSync(QUARANTINE_PATH, 'utf-8')) as QuarantineFile;
  return data.tests ?? [];
}

export function addToQuarantine(testPattern: string): void {
  const list = loadQuarantineList();
  if (!list.includes(testPattern)) {
    list.push(testPattern);
    writeFileSync(
      QUARANTINE_PATH,
      JSON.stringify({ description: 'Auto-quarantined flaky tests', tests: list }, null, 2),
    );
  }
}

export function removeFromQuarantine(testPattern: string): void {
  const list = loadQuarantineList().filter((t) => t !== testPattern);
  writeFileSync(
    QUARANTINE_PATH,
    JSON.stringify({ description: 'Flaky tests quarantined from blocking CI', tests: list }, null, 2),
  );
}
