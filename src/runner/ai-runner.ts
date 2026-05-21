import { readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { AiOrchestrator } from '../ai/orchestrator.js';
import { NaturalLanguageSpecSchema } from '../core/schemas/index.js';
import { createChildLogger } from '../core/logger.js';
import { NaturalLanguageCompiler } from '../compiler/nl-compiler.js';

const log = createChildLogger({ module: 'ai-runner' });

export type RunMode = 'mcp' | 'compile' | 'both';

export interface RunOptions {
  specPath: string;
  mode?: RunMode;
}

export class AiTestRunner {
  private orchestrator = new AiOrchestrator();
  private compiler = new NaturalLanguageCompiler();

  async run(options: RunOptions): Promise<{ mcp?: unknown; compiled?: string }> {
    const content = readFileSync(options.specPath, 'utf-8');
    const raw = parseYaml(content);
    const spec = NaturalLanguageSpecSchema.parse(raw);
    const mode = options.mode ?? 'both';

    log.info({ spec: spec.name, mode }, 'Starting AI test run');
    const result: { mcp?: unknown; compiled?: string } = {};

    if (mode === 'mcp' || mode === 'both') {
      result.mcp = await this.orchestrator.executeSpec(spec);
    }

    if (mode === 'compile' || mode === 'both') {
      result.compiled = await this.compiler.compile(spec, options.specPath);
    }

    return result;
  }
}
