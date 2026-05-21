import { writeFileSync, readFileSync } from 'node:fs';
import { HealingResultSchema, type HealingResult } from '../core/schemas/index.js';
import { config } from '../core/config.js';
import { createChildLogger } from '../core/logger.js';
import { closeMcpClient, getMcpClient } from '../mcp/client.js';
import { getTraceStore } from '../mcp/trace-store.js';
import { SYSTEM_PROMPT_HEALER, buildHealPrompt } from '../ai/prompts.js';
import { getLlmProvider } from '../ai/providers/factory.js';

const log = createChildLogger({ module: 'self-healer' });

export interface HealRequest {
  testCode: string;
  error: string;
  testPath?: string;
}

export class SelfHealer {
  private llm = getLlmProvider();

  async heal(request: HealRequest): Promise<HealingResult> {
    if (!config.ai.healingEnabled) {
      return HealingResultSchema.parse({
        success: false,
        originalSelector: '',
        explanation: 'Self-healing is disabled (AI_HEALING_ENABLED=false)',
      });
    }

    const trace = getTraceStore(`heal-${Date.now()}`);
    trace.record({ type: 'healing_attempt', data: { testPath: request.testPath } });

    let snapshot = '';
    try {
      const mcp = await getMcpClient();
      snapshot = await mcp.snapshot();
      await closeMcpClient();
    } catch (err) {
      log.warn({ err }, 'Could not capture MCP snapshot for healing');
      snapshot = '(snapshot unavailable)';
    }

    const response = await this.llm.complete({
      systemPrompt: SYSTEM_PROMPT_HEALER,
      messages: [
        {
          role: 'user',
          content: buildHealPrompt(request.testCode, request.error, snapshot),
        },
      ],
    });

    try {
      const json = extractJson(response.content);
      const parsed = HealingResultSchema.parse({
        ...JSON.parse(json),
        originalSelector: extractSelector(request.testCode),
      });

      if (parsed.success && parsed.patchedCode && request.testPath) {
        this.applyPatch(request.testPath, parsed.patchedCode);
        log.info({ testPath: request.testPath }, 'Applied healed test patch');
      }

      trace.record({
        type: 'healing_attempt',
        data: { success: parsed.success, explanation: parsed.explanation },
      });

      return parsed;
    } catch (err) {
      const explanation = `Failed to parse healing response: ${err instanceof Error ? err.message : String(err)}`;
      return HealingResultSchema.parse({
        success: false,
        originalSelector: extractSelector(request.testCode),
        explanation,
      });
    }
  }

  async healFromFile(testPath: string, errorMessage: string): Promise<HealingResult> {
    const testCode = readFileSync(testPath, 'utf-8');
    return this.heal({ testCode, error: errorMessage, testPath });
  }

  private applyPatch(testPath: string, patchedCode: string): void {
    writeFileSync(testPath, patchedCode, 'utf-8');
  }
}

function extractJson(text: string): string {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('No JSON in healing response');
  return match[0];
}

function extractSelector(code: string): string {
  const match = code.match(/getBy\w+\([^)]+\)/);
  return match?.[0] ?? 'unknown';
}
