import { config } from '../../core/config.js';
import { createChildLogger } from '../../core/logger.js';
import { AnthropicProvider } from './anthropic.js';
import type { LlmCompletionOptions, LlmCompletionResult, LlmProvider } from './base.js';
import { OpenAIProvider } from './openai.js';

const log = createChildLogger({ module: 'llm-factory' });

const providers: Record<string, LlmProvider> = {
  anthropic: new AnthropicProvider(),
  openai: new OpenAIProvider(),
};

export function getProvider(name: 'anthropic' | 'openai'): LlmProvider {
  const provider = providers[name];
  if (!provider) throw new Error(`Unknown LLM provider: ${name}`);
  return provider;
}

/**
 * Resolves primary provider with automatic fallback to secondary.
 */
export class LlmProviderChain implements LlmProvider {
  readonly name = 'chain';

  isAvailable(): boolean {
    return (
      getProvider(config.llm.primaryProvider).isAvailable() ||
      getProvider(config.llm.fallbackProvider).isAvailable()
    );
  }

  async complete(options: LlmCompletionOptions): Promise<LlmCompletionResult> {
    const order: Array<'anthropic' | 'openai'> = [
      config.llm.primaryProvider,
      config.llm.fallbackProvider,
    ];

    let lastError: Error | undefined;

    for (const providerName of order) {
      const provider = getProvider(providerName);
      if (!provider.isAvailable()) {
        log.warn({ provider: providerName }, 'Provider not available, skipping');
        continue;
      }
      try {
        return await provider.complete(options);
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        log.error({ provider: providerName, err: lastError.message }, 'LLM request failed');
      }
    }

    throw lastError ?? new Error('No LLM providers available');
  }
}

let chainInstance: LlmProviderChain | null = null;

export function getLlmProvider(): LlmProvider {
  if (!chainInstance) chainInstance = new LlmProviderChain();
  return chainInstance;
}
