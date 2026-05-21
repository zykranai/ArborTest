import { getLlmProvider } from './providers/factory.js';
import { createChildLogger } from '../core/logger.js';
import { getTraceStore } from '../mcp/trace-store.js';

const log = createChildLogger({ module: 'failure-analyzer' });

export type FailureCategory =
  | 'selector'
  | 'network'
  | 'race_condition'
  | 'app_bug'
  | 'test_bug'
  | 'environment'
  | 'unknown';

export interface FailureAnalysis {
  category: FailureCategory;
  isFlaky: boolean;
  confidence: number;
  summary: string;
  suggestedFix: string;
}

const ANALYSIS_PROMPT = `Analyze this test failure and classify it.
Categories: selector, network, race_condition, app_bug, test_bug, environment, unknown
Also assess if likely flaky (true/false) with confidence 0-1.
Return JSON only: { "category": string, "isFlaky": boolean, "confidence": number, "summary": string, "suggestedFix": string }`;

export class FailureAnalyzer {
  private llm = getLlmProvider();

  async analyze(params: {
    testName: string;
    error: string;
    stackTrace?: string;
    snapshot?: string;
  }): Promise<FailureAnalysis> {
    const trace = getTraceStore(`analysis-${Date.now()}`);

    const response = await this.llm.complete({
      systemPrompt: ANALYSIS_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Test: ${params.testName}\nError: ${params.error}\nStack: ${params.stackTrace ?? 'n/a'}\nSnapshot excerpt: ${(params.snapshot ?? '').slice(0, 4000)}`,
        },
      ],
    });

    trace.record({ type: 'llm_response', data: { purpose: 'failure_analysis' } });

    try {
      const match = response.content.match(/\{[\s\S]*\}/);
      return JSON.parse(match?.[0] ?? '{}') as FailureAnalysis;
    } catch {
      log.warn('Failed to parse failure analysis');
      return {
        category: 'unknown',
        isFlaky: false,
        confidence: 0,
        summary: response.content.slice(0, 500),
        suggestedFix: 'Review trace and screenshot manually',
      };
    }
  }
}
