#!/usr/bin/env node
import { resolve } from 'node:path';
import { validateIntentFile } from '../intent/validate.js';

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: validate-intent <path.intent.yaml>');
  process.exit(1);
}

const result = validateIntentFile(resolve(filePath));
if (!result.valid) {
  console.error('Invalid intent:');
  for (const err of result.errors ?? []) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`Valid intent v1: ${result.intent?.id} (${result.intent?.steps.length} steps)`);
