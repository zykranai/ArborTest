import { readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import { TestIntentSchemaV1 } from './v1/schema.js';

export function validateIntentFile(filePath: string): {
  valid: boolean;
  errors?: string[];
  intent?: ReturnType<typeof TestIntentSchemaV1.parse>;
} {
  const raw = parseYaml(readFileSync(filePath, 'utf-8'));
  const result = TestIntentSchemaV1.safeParse(raw);
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
    };
  }
  return { valid: true, intent: result.data };
}
