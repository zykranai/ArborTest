#!/usr/bin/env node
import { resolve } from 'node:path';
import { SelfHealer } from '../healing/self-healer.js';
import { logger } from '../core/logger.js';

async function main(): Promise<void> {
  const testPath = process.argv[2];
  const errorMessage = process.argv.slice(3).join(' ') || 'Test failed';

  if (!testPath) {
    console.error('Usage: arbortest-heal <test.spec.ts> [error message]');
    process.exit(1);
  }

  const healer = new SelfHealer();
  const result = await healer.healFromFile(resolve(testPath), errorMessage);

  logger.info({ result }, 'Healing complete');
  console.log(JSON.stringify(result, null, 2));

  if (!result.success) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
