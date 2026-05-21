import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { scrubPii } from '../security/pii-scrubber.js';

export default class SlackReporter implements Reporter {
  private webhookUrl: string;
  private failures: Array<{ test: string; error: string }> = [];

  constructor(options: { webhookUrl?: string } = {}) {
    this.webhookUrl = options.webhookUrl ?? process.env.SLACK_WEBHOOK_URL ?? '';
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    if (result.status === 'failed' || result.status === 'timedOut') {
      const error = result.errors[0]?.message ?? 'Unknown error';
      this.failures.push({
        test: test.titlePath().join(' > '),
        error: scrubPii(error).slice(0, 500),
      });
    }
  }

  async onEnd(result: FullResult): Promise<void> {
    if (!this.webhookUrl || this.failures.length === 0) return;

    const reportUrl = process.env.CI
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : 'local run';

    const payload = {
      text: `Test run ${result.status}: ${this.failures.length} failure(s)`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Playwright Tests ${result.status}*\n<${reportUrl}|View CI Run>`,
          },
        },
        ...this.failures.slice(0, 5).map((f) => ({
          type: 'section',
          text: { type: 'mrkdwn', text: `*${f.test}*\n\`\`\`${f.error}\`\`\`` },
        })),
      ],
    };

    await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }
}
