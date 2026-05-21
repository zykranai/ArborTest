import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';

interface FlakinessRecord {
  test: string;
  runs: Array<{ status: string; duration: number; timestamp: string; retried: boolean }>;
  failRate: number;
  flakyScore: number;
}

interface FlakinessHistory {
  version: number;
  records: Record<string, FlakinessRecord>;
}

const MAX_RUNS = 50;

export default class FlakinessReporter implements Reporter {
  private outputFile: string;
  private runResults: Array<{ test: string; result: TestResult }> = [];

  constructor(options: { outputFile?: string } = {}) {
    this.outputFile = options.outputFile ?? 'reports/flakiness/history.json';
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.runResults.push({
      test: test.titlePath().join(' > '),
      result,
    });
  }

  onEnd(_result: FullResult): void {
    const dir = dirname(this.outputFile);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

    let history: FlakinessHistory = { version: 1, records: {} };
    if (existsSync(this.outputFile)) {
      history = JSON.parse(readFileSync(this.outputFile, 'utf-8')) as FlakinessHistory;
    }

    for (const { test, result } of this.runResults) {
      if (!history.records[test]) {
        history.records[test] = { test, runs: [], failRate: 0, flakyScore: 0 };
      }
      const record = history.records[test];
      record.runs.push({
        status: result.status,
        duration: result.duration,
        timestamp: new Date().toISOString(),
        retried: result.retry > 0,
      });
      if (record.runs.length > MAX_RUNS) record.runs = record.runs.slice(-MAX_RUNS);

      const failures = record.runs.filter((r) => r.status === 'failed' || r.status === 'timedOut');
      record.failRate = failures.length / record.runs.length;
      const retriedPasses = record.runs.filter((r) => r.retried && r.status === 'passed').length;
      record.flakyScore = Math.min(1, retriedPasses / record.runs.length + record.failRate * 0.5);
    }

    writeFileSync(this.outputFile, JSON.stringify(history, null, 2));
  }
}
