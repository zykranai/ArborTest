import { createChildLogger } from '../core/logger.js';
import type { NaturalLanguageStep } from '../core/schemas/index.js';
import type { PlaywrightMcpClient } from './client.js';

const log = createChildLogger({ module: 'playwright-bridge' });

/** Maps NL step actions to Playwright MCP tool invocations. */
const ACTION_TOOL_MAP: Record<string, string> = {
  navigate: 'browser_navigate',
  click: 'browser_click',
  fill: 'browser_type',
  select: 'browser_select_option',
  check: 'browser_click',
  uncheck: 'browser_click',
  hover: 'browser_hover',
  press: 'browser_press_key',
  wait: 'browser_wait_for',
  assert: 'browser_snapshot',
  screenshot: 'browser_take_screenshot',
};

export class PlaywrightMcpBridge {
  constructor(private mcp: PlaywrightMcpClient) {}

  async executeStep(step: NaturalLanguageStep, baseUrl: string): Promise<void> {
    log.info({ action: step.action, description: step.description }, 'Executing step via MCP');

    const toolName = ACTION_TOOL_MAP[step.action] ?? 'browser_click';

    switch (step.action) {
      case 'navigate': {
        const url = step.value ?? step.target ?? baseUrl;
        const fullUrl = url.startsWith('http') ? url : new URL(url, baseUrl).href;
        await this.mcp.navigate(fullUrl);
        break;
      }
      case 'fill': {
        await this.mcp.browserAction(toolName, {
          element: step.target ?? step.description,
          ref: step.target,
          text: step.value ?? '',
        });
        break;
      }
      case 'click':
      case 'check':
      case 'uncheck':
      case 'hover': {
        await this.mcp.browserAction(toolName, {
          element: step.description,
          ref: step.target,
        });
        break;
      }
      case 'press': {
        await this.mcp.browserAction(toolName, { key: step.value ?? 'Enter' });
        break;
      }
      case 'wait': {
        await this.mcp.browserAction(toolName, {
          time: step.timeout ?? 1000,
          text: step.value,
        });
        break;
      }
      case 'assert': {
        const snapshot = await this.mcp.snapshot();
        if (step.value && !snapshot.includes(step.value)) {
          throw new Error(`Assertion failed: expected "${step.value}" in page snapshot`);
        }
        break;
      }
      case 'screenshot': {
        await this.mcp.browserAction(toolName, { filename: step.value ?? 'screenshot.png' });
        break;
      }
      case 'custom': {
        await this.mcp.browserAction('browser_evaluate', {
          function: step.value ?? '() => true',
        });
        break;
      }
      default:
        throw new Error(`Unsupported action: ${step.action}`);
    }
  }
}
