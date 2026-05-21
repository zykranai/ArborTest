export { config, getConfig } from './core/config.js';
export { logger, createChildLogger } from './core/logger.js';
export * from './core/schemas/index.js';

export { getLlmProvider, getProvider, LlmProviderChain } from './ai/providers/factory.js';
export type { LlmProvider, LlmCompletionResult } from './ai/providers/base.js';
export { AiOrchestrator } from './ai/orchestrator.js';

export { PlaywrightMcpClient, getMcpClient, closeMcpClient } from './mcp/client.js';
export { PlaywrightMcpBridge } from './mcp/playwright-bridge.js';
export { TraceStore, getTraceStore } from './mcp/trace-store.js';

export { NaturalLanguageCompiler } from './compiler/nl-compiler.js';
export { SelfHealer } from './healing/self-healer.js';
export { AiTestRunner } from './runner/ai-runner.js';

// Production framework modules
export { BasePage } from './framework/pages/base.page.js';
export { ActionWrapper } from './framework/actions/action-wrapper.js';
export { smartLocator, resolveLocator } from './framework/locators/strategy.js';
export { ApiClient } from './api/api-client.js';
export { loadEnvironment } from './data/env-loader.js';
export { createUser } from './data/factories/user.factory.js';
export { saveStorageState, hasCredentials, getStorageStatePath } from './auth/auth-manager.js';
export { generateTotp } from './auth/totp.js';
export { getFeatureFlagProvider } from './feature-flags/provider.js';
export { blockThirdPartyRequests, mockApi } from './network/block-third-party.js';
export { addToQuarantine, loadQuarantineList } from './flakiness/quarantine.js';
export { runAxeCheck, assertNoCriticalViolations } from './a11y/axe-check.js';
export { captureWebVitals, assertPerformanceBudget } from './performance/lighthouse-audit.js';
export { scrubPii } from './security/pii-scrubber.js';
export { FailureAnalyzer } from './ai/failure-analyzer.js';
