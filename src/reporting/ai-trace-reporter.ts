import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

interface AiTraceReporterOptions {
  outputDir?: string;
}

/**
 * Custom Playwright reporter that aggregates AI/MCP trace metadata per test run.
 */
export default class AiTraceReporter implements Reporter {
  private outputDir: string;
  private traces: Array<{
    test: string;
    status: string;
    duration: number;
    errors: string[];
    attachments: string[];
  }> = [];

  constructor(options: AiTraceReporterOptions = {}) {
    this.outputDir = options.outputDir ?? 'reports/ai-traces';
  }

  onBegin(_config: FullConfig, _suite: Suite): void {
    if (!existsSync(this.outputDir)) {
      mkdirSync(this.outputDir, { recursive: true });
    }
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.traces.push({
      test: test.titlePath().join(' > '),
      status: result.status,
      duration: result.duration,
      errors: result.errors.map((e) => e.message ?? String(e)),
      attachments: result.attachments.map((a) => a.name),
    });
  }

  onEnd(result: FullResult): void {
    const report = {
      generatedAt: new Date().toISOString(),
      status: result.status,
      duration: result.duration,
      tests: this.traces,
      aiTraceNote:
        'Full LLM/MCP traces are in reports/ai-traces/*.jsonl from AI orchestration runs',
    };

    const path = join(this.outputDir, `playwright-run-${Date.now()}.json`);
    writeFileSync(path, JSON.stringify(report, null, 2));

    const html = generateHtmlReport(report);
    writeFileSync(join(this.outputDir, 'index.html'), html);
  }
}

function generateHtmlReport(report: {
  generatedAt: string;
  status: string;
  duration: number;
  tests: Array<{ test: string; status: string; duration: number; errors: string[] }>;
}): string {
  const rows = report.tests
    .map(
      (t) => `<tr>
        <td>${escapeHtml(t.test)}</td>
        <td class="status-${t.status}">${t.status}</td>
        <td>${t.duration}ms</td>
        <td>${t.errors.map(escapeHtml).join('<br>') || '—'}</td>
      </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>AI Trace Report</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 2rem; background: #0f172a; color: #e2e8f0; }
    h1 { color: #38bdf8; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { border: 1px solid #334155; padding: 0.5rem 1rem; text-align: left; }
    th { background: #1e293b; }
    .status-passed { color: #4ade80; }
    .status-failed { color: #f87171; }
    .meta { color: #94a3b8; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>AI-Powered Test Trace Report</h1>
  <p class="meta">Generated: ${report.generatedAt} | Status: ${report.status} | Duration: ${report.duration}ms</p>
  <table>
    <thead><tr><th>Test</th><th>Status</th><th>Duration</th><th>Errors</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
