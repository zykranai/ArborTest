import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

const EnvironmentSchema = z.object({
  name: z.string(),
  baseUrl: z.string().url(),
  apiUrl: z.string().url().optional(),
  timeouts: z
    .object({
      test: z.number().optional(),
      action: z.number().optional(),
    })
    .optional(),
  featureFlags: z.record(z.boolean()).optional(),
});

export type EnvironmentConfig = z.infer<typeof EnvironmentSchema>;

export function loadEnvironment(name?: string): EnvironmentConfig {
  const envName = name ?? process.env.TEST_ENV ?? 'dev';
  const path = resolve(process.cwd(), 'config/environments', `${envName}.json`);

  if (!existsSync(path)) {
    throw new Error(`Environment config not found: ${path}`);
  }

  const raw = JSON.parse(readFileSync(path, 'utf-8')) as unknown;
  const config = EnvironmentSchema.parse(raw);

  return {
    ...config,
    baseUrl: process.env.BASE_URL ?? config.baseUrl,
    apiUrl: process.env.API_URL ?? config.apiUrl,
  };
}
