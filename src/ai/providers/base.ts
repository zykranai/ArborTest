import type { LlmMessage } from '../../core/schemas/index.js';

export interface LlmCompletionOptions {
  messages: LlmMessage[];
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
}

export interface LlmCompletionResult {
  content: string;
  model: string;
  provider: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
}

export interface LlmProvider {
  readonly name: string;
  complete(options: LlmCompletionOptions): Promise<LlmCompletionResult>;
  isAvailable(): boolean;
}
