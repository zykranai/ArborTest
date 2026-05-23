#!/usr/bin/env node
import { resolve } from 'node:path';
import { NaturalLanguageCompiler } from '../compiler/nl-compiler.js';
import { logger } from '../core/logger.js';

async function main(): Promise<void> {
  const specPath = process.argv[2];
  if (!specPath) {
    console.error('Usage: arbortest-compile <spec.nl.yaml>');
    process.exit(1);
  }

  const compiler = new NaturalLanguageCompiler();
  const output = await compiler.compileFile(resolve(specPath));
  logger.info({ output }, 'Compilation complete');
  console.log(`Compiled: ${output}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
