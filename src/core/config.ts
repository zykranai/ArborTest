import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));

const ConfigSchema = z.object({
  framework: z.object({
    name: z.string(),
    version: z.string(),
  }),
  mcp: z.object({
    playwright: z.object({
      command: z.string(),
      args: z.array(z.string()),
      headless: z.boolean().default(true),
      browser: z.enum(['chromium', 'firefox', 'webkit']).default('chromium'),
    }),
  }),
  llm: z.object({
    primaryProvider: z.enum(['anthropic', 'openai']),
    primaryModel: z.string(),
    fallbackProvider: z.enum(['anthropic', 'openai']),
    fallbackModel: z.string(),
    maxTokens: z.number().default(8192),
    temperature: z.number().default(0.1),
  }),
  ai: z.object({
    maxIterations: z.number().default(25),
    healingEnabled: z.boolean().default(true),
    traceEnabled: z.boolean().default(true),
  }),
  compiler: z.object({
    outputDir: z.string(),
    templateVersion: z.string(),
  }),
});

export type FrameworkConfig = z.infer<typeof ConfigSchema>;

function loadDefaultConfig(): FrameworkConfig {
  const configPath = resolve(__dirname, '../../config/default.json');
  const raw = JSON.parse(readFileSync(configPath, 'utf-8')) as unknown;
  return ConfigSchema.parse(raw);
}

const defaults = loadDefaultConfig();

export const config = {
  framework: defaults.framework,
  baseUrl: process.env.BASE_URL ?? 'https://playwright.dev',
  mcp: {
    playwright: {
      command: process.env.MCP_PLAYWRIGHT_COMMAND ?? defaults.mcp.playwright.command,
      args: process.env.MCP_PLAYWRIGHT_ARGS
        ? process.env.MCP_PLAYWRIGHT_ARGS.split(',')
        : defaults.mcp.playwright.args,
      headless: process.env.MCP_PLAYWRIGHT_HEADLESS !== 'false',
      browser: (process.env.MCP_PLAYWRIGHT_BROWSER ??
        defaults.mcp.playwright.browser) as 'chromium' | 'firefox' | 'webkit',
    },
  },
  llm: {
    primaryProvider: (process.env.LLM_PROVIDER ??
      defaults.llm.primaryProvider) as 'anthropic' | 'openai',
    primaryModel: process.env.LLM_MODEL ?? defaults.llm.primaryModel,
    fallbackProvider: (process.env.LLM_FALLBACK_PROVIDER ??
      defaults.llm.fallbackProvider) as 'anthropic' | 'openai',
    fallbackModel: process.env.LLM_FALLBACK_MODEL ?? defaults.llm.fallbackModel,
    maxTokens: Number(process.env.LLM_MAX_TOKENS ?? defaults.llm.maxTokens),
    temperature: Number(process.env.LLM_TEMPERATURE ?? defaults.llm.temperature),
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    openaiApiKey: process.env.OPENAI_API_KEY,
  },
  ai: {
    maxIterations: Number(process.env.AI_MAX_ITERATIONS ?? defaults.ai.maxIterations),
    healingEnabled: process.env.AI_HEALING_ENABLED !== 'false',
    traceEnabled: process.env.AI_TRACE_ENABLED !== 'false',
  },
  compiler: {
    outputDir: process.env.COMPILER_OUTPUT_DIR ?? defaults.compiler.outputDir,
    templateVersion: defaults.compiler.templateVersion,
  },
  logLevel: process.env.LOG_LEVEL ?? 'info',
} as const;

export function getConfig(): typeof config {
  return config;
}
