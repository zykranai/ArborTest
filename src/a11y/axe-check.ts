import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export type WcagLevel = 'A' | 'AA' | 'AAA';

const WCAG_TAGS: Record<WcagLevel, string[]> = {
  A: ['wcag2a', 'wcag21a'],
  AA: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  AAA: ['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag21aaa'],
};

export interface AxeCheckOptions {
  level?: WcagLevel;
  include?: string[];
  exclude?: string[];
}

export async function runAxeCheck(
  page: Page,
  options: AxeCheckOptions = {},
): Promise<Awaited<ReturnType<AxeBuilder['analyze']>>> {
  const level = options.level ?? (process.env.WCAG_LEVEL as WcagLevel) ?? 'AA';
  const builder = new AxeBuilder({ page: page as never }).withTags(WCAG_TAGS[level]);

  if (options.include?.length) builder.include(options.include);
  if (options.exclude?.length) builder.exclude(options.exclude);

  return builder.analyze();
}

export async function assertNoCriticalViolations(
  page: Page,
  options: AxeCheckOptions = {},
): Promise<void> {
  const results = await runAxeCheck(page, options);
  const critical = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );

  if (critical.length > 0) {
    const summary = critical.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`).join('\n');
    throw new Error(`Accessibility violations found:\n${summary}`);
  }
}
