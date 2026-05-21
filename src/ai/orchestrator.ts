import { config } from '../core/config.js';
import { createChildLogger } from '../core/logger.js';
import type { NaturalLanguageSpec } from '../core/schemas/index.js';
import { closeMcpClient, getMcpClient } from '../mcp/client.js';
import { PlaywrightMcpBridge } from '../mcp/playwright-bridge.js';
import { getTraceStore, resetTraceStore } from '../mcp/trace-store.js';
import {
  SYSTEM_PROMPT_ORCHESTRATOR,
  buildExecutionPrompt,
} from './prompts.js';
import { getLlmProvider } from './providers/factory.js';

const log = createChildLogger({ module: 'orchestrator' });

export interface ExecutionResult {
  passed: boolean;
  summary: string;
  stepsExecuted: number;
  tracePath?: string;
  aiAnalysis?: string;
}

export class AiOrchestrator {
  private llm = getLlmProvider();

  async executeSpec(spec: NaturalLanguageSpec): Promise<ExecutionResult> {
    resetTraceStore();
    const trace = getTraceStore(`exec-${spec.name}-${Date.now()}`);
    const baseUrl = spec.baseUrl ?? config.baseUrl;

    trace.record({ type: 'test_start', testId: spec.name, data: { spec: spec.name, baseUrl } });

    const mcp = await getMcpClient();
    const bridge = new PlaywrightMcpBridge(mcp);

    let stepsExecuted = 0;
    let passed = true;
    let summary = '';

    try {
      // AI-guided planning pass
      const planPrompt = buildExecutionPrompt(
        spec.steps.map((s) => s.description),
        baseUrl,
      );

      trace.record({ type: 'llm_request', data: { purpose: 'execution_plan' } });

      const planResponse = await this.llm.complete({
        systemPrompt: SYSTEM_PROMPT_ORCHESTRATOR,
        messages: [{ role: 'user', content: planPrompt }],
      });

      trace.record({
        type: 'llm_response',
        data: { content: planResponse.content.slice(0, 2000) },
      });

      log.info({ spec: spec.name }, 'Executing steps via MCP bridge');

      for (const step of spec.steps) {
        try {
          await bridge.executeStep(step, baseUrl);
          stepsExecuted++;
        } catch (stepErr) {
          passed = false;
          const errMsg = stepErr instanceof Error ? stepErr.message : String(stepErr);
          summary = `Failed at step "${step.description}": ${errMsg}`;

          if (config.ai.healingEnabled) {
            const snapshot = await mcp.snapshot();
            const healAnalysis = await this.analyzeFailure(step.description, errMsg, snapshot);
            summary += `\nAI Analysis: ${healAnalysis}`;
          }
          break;
        }
      }

      if (passed) {
        summary = `All ${stepsExecuted} steps passed for "${spec.name}"`;
      }
    } catch (err) {
      passed = false;
      summary = err instanceof Error ? err.message : String(err);
      trace.record({ type: 'error', data: { message: summary } });
    } finally {
      trace.record({
        type: 'test_end',
        testId: spec.name,
        data: { passed, stepsExecuted },
      });
      await closeMcpClient();
    }

    const tracePath = trace.flush();

    return {
      passed,
      summary,
      stepsExecuted,
      tracePath,
    };
  }

  private async analyzeFailure(
    step: string,
    error: string,
    snapshot: string,
  ): Promise<string> {
    const response = await this.llm.complete({
      systemPrompt: SYSTEM_PROMPT_ORCHESTRATOR,
      messages: [
        {
          role: 'user',
          content: `Step failed: ${step}\nError: ${error}\n\nSnapshot:\n${snapshot.slice(0, 8000)}\n\nProvide brief root cause and suggested fix.`,
        },
      ],
    });
    return response.content.slice(0, 1000);
  }
}
