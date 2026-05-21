import Anthropic from '@anthropic-ai/sdk';
import { config } from '../../core/config.js';
import { createChildLogger } from '../../core/logger.js';
import type { LlmCompletionOptions, LlmCompletionResult, LlmProvider } from './base.js';

const log = createChildLogger({ provider: 'anthropic' });

export class AnthropicProvider implements LlmProvider {
  readonly name = 'anthropic';
  private client: Anthropic | null = null;

  private getClient(): Anthropic {
    if (!this.client) {
      const apiKey = config.llm.anthropicApiKey;
      if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set');
      this.client = new Anthropic({ apiKey });
    }
    return this.client;
  }

  isAvailable(): boolean {
    return Boolean(config.llm.anthropicApiKey);
  }

  async complete(options: LlmCompletionOptions): Promise<LlmCompletionResult> {
    const client = this.getClient();
    const model = config.llm.primaryModel;

    const systemMessages = options.messages.filter((m) => m.role === 'system');
    const nonSystemMessages = options.messages.filter((m) => m.role !== 'system');

    const system =
      options.systemPrompt ??
      systemMessages.map((m) => m.content).join('\n') ??
      undefined;

    log.debug({ model, messageCount: options.messages.length }, 'Anthropic completion request');

    const response = await client.messages.create({
      model,
      max_tokens: options.maxTokens ?? config.llm.maxTokens,
      temperature: options.temperature ?? config.llm.temperature,
      system: system ?? 'You are an expert test automation engineer.',
      messages: nonSystemMessages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    });

    const textBlock = response.content.find((b) => b.type === 'text');
    const content = textBlock && 'text' in textBlock ? textBlock.text : '';

    return {
      content,
      model: response.model,
      provider: this.name,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  }
}
