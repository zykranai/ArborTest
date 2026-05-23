#!/usr/bin/env node
import { resolve } from 'node:path';
import { AiTestRunner } from '../runner/ai-runner.js';
import { logger } from '../core/logger.js';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const specPath = args.find((a) => !a.startsWith('--'));
  const modeArg = args.find((a) => a.startsWith('--mode='));
  const mode = (modeArg?.split('=')[1] ?? 'both') as 'mcp' | 'compile' | 'both';

  if (!specPath) {
    console.error('Usage: arbortest <spec.nl.yaml> [--mode=mcp|compile|both]');
    process.exit(1);
  }

  const runner = new AiTestRunner();
  const result = await runner.run({
    specPath: resolve(specPath),
    mode,
  });

  logger.info({ result }, 'AI test run complete');

  const mcpResult = result.mcp as { passed?: boolean } | undefined;
  if (mcpResult && mcpResult.passed === false) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
