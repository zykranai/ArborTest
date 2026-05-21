import { z } from 'zod';

export const NaturalLanguageStepSchema = z.object({
  action: z.enum([
    'navigate',
    'click',
    'fill',
    'select',
    'check',
    'uncheck',
    'hover',
    'press',
    'wait',
    'assert',
    'screenshot',
    'custom',
  ]),
  target: z.string().optional(),
  value: z.string().optional(),
  description: z.string(),
  timeout: z.number().optional(),
});

export const NaturalLanguageSpecSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  tags: z.array(z.string()).default([]),
  baseUrl: z.string().url().optional(),
  steps: z.array(NaturalLanguageStepSchema).min(1),
  metadata: z.record(z.unknown()).optional(),
});

export const CompiledStepSchema = z.object({
  id: z.string(),
  playwrightCode: z.string(),
  originalDescription: z.string(),
  selector: z.string().optional(),
});

export const CompiledSpecSchema = z.object({
  name: z.string(),
  fileName: z.string(),
  steps: z.array(CompiledStepSchema),
  generatedAt: z.string(),
  sourceSpec: z.string(),
});

export const AiTraceEventSchema = z.object({
  timestamp: z.string(),
  type: z.enum([
    'llm_request',
    'llm_response',
    'mcp_tool_call',
    'mcp_tool_result',
    'healing_attempt',
    'compilation',
    'test_start',
    'test_end',
    'error',
  ]),
  testId: z.string().optional(),
  data: z.record(z.unknown()),
});

export const HealingResultSchema = z.object({
  success: z.boolean(),
  originalSelector: z.string(),
  healedSelector: z.string().optional(),
  explanation: z.string(),
  patchedCode: z.string().optional(),
});

export const LlmMessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant']),
  content: z.string(),
});

export const McpToolCallSchema = z.object({
  name: z.string(),
  arguments: z.record(z.unknown()),
});

export type NaturalLanguageStep = z.infer<typeof NaturalLanguageStepSchema>;
export type NaturalLanguageSpec = z.infer<typeof NaturalLanguageSpecSchema>;
export type CompiledStep = z.infer<typeof CompiledStepSchema>;
export type CompiledSpec = z.infer<typeof CompiledSpecSchema>;
export type AiTraceEvent = z.infer<typeof AiTraceEventSchema>;
export type HealingResult = z.infer<typeof HealingResultSchema>;
export type LlmMessage = z.infer<typeof LlmMessageSchema>;
export type McpToolCall = z.infer<typeof McpToolCallSchema>;
