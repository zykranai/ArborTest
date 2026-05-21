import OpenAI from 'openai';
import { config } from '../../core/config.js';
import { createChildLogger } from '../../core/logger.js';
import type { LlmCompletionOptions, LlmCompletionResult, LlmProvider } from './base.js';

const log = createChildLogger({ provider: 'openai' });

export class OpenAIProvider implements LlmProvider {
  readonly name = 'openai';
  private client: OpenAI | null = null;

  private getClient(): OpenAI {
    if (!this.client) {
      const apiKey = config.llm.openaiApiKey;
      if (!apiKey) throw new Error('OPENAI_API_KEY is not set');
      this.client = new OpenAI({ apiKey });
    }
    return this.client;
  }

  isAvailable(): boolean {
    return Boolean(config.llm.openaiApiKey);
  }

  async complete(options: LlmCompletionOptions): Promise<LlmCompletionResult> {
    const client = this.getClient();
    const model =
      config.llm.primaryProvider === 'openai'
        ? config.llm.primaryModel
        : config.llm.fallbackModel;

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (options.systemPrompt) {
      messages.push({ role: 'system', content: options.systemPrompt });
    }

    for (const msg of options.messages) {
      messages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    log.debug({ model, messageCount: messages.length }, 'OpenAI completion request');

    const response = await client.chat.completions.create({
      model,
      max_tokens: options.maxTokens ?? config.llm.maxTokens,
      temperature: options.temperature ?? config.llm.temperature,
      messages,
    });

    const content = response.choices[0]?.message?.content ?? '';

    return {
      content,
      model: response.model,
      provider: this.name,
      usage: {
        inputTokens: response.usage?.prompt_tokens,
        outputTokens: response.usage?.completion_tokens,
      },
    };
  }
}
