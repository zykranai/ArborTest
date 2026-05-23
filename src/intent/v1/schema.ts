import { z } from 'zod';

/**
 * ArborTest Intent Schema v1 — agent-agnostic test description.
 * Same file can compile to Playwright (CI) or drive an MCP agent (explore/heal).
 */
export const INTENT_VERSION = '1.0' as const;

const LocatorIntentSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('testId'), value: z.string() }),
  z.object({
    type: z.literal('role'),
    role: z.string(),
    name: z.string().optional(),
    exact: z.boolean().optional(),
  }),
  z.object({ type: z.literal('label'), value: z.string(), exact: z.boolean().optional() }),
  z.object({ type: z.literal('text'), value: z.string(), exact: z.boolean().optional() }),
  z.object({ type: z.literal('placeholder'), value: z.string() }),
]);

const StepIntentSchema = z.object({
  id: z.string().optional(),
  kind: z.enum([
    'navigate',
    'click',
    'fill',
    'select',
    'press',
    'wait',
    'assert',
    'screenshot',
    'custom',
  ]),
  description: z.string(),
  locator: LocatorIntentSchema.optional(),
  value: z.string().optional(),
  timeoutMs: z.number().int().positive().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const TestIntentSchemaV1 = z.object({
  intentVersion: z.literal(INTENT_VERSION),
  id: z.string(),
  name: z.string(),
  goal: z.string().optional(),
  tags: z.array(z.string()).default([]),
  baseUrl: z.string().url().optional(),
  runModes: z
    .object({
      compile: z.boolean().default(true),
      mcpAgent: z.boolean().default(false),
    })
    .default({}),
  steps: z.array(StepIntentSchema).min(1),
});

export type TestIntentV1 = z.infer<typeof TestIntentSchemaV1>;
export type StepIntentV1 = z.infer<typeof StepIntentSchema>;
export type LocatorIntentV1 = z.infer<typeof LocatorIntentSchema>;
