import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import type { Tool } from '@modelcontextprotocol/sdk/types.js';
import { config } from '../core/config.js';
import { createChildLogger } from '../core/logger.js';
import { getTraceStore } from './trace-store.js';

const log = createChildLogger({ module: 'mcp-client' });

export interface McpClientOptions {
  command?: string;
  args?: string[];
  env?: Record<string, string>;
}

export class PlaywrightMcpClient {
  private client: Client | null = null;
  private transport: StdioClientTransport | null = null;
  private tools: Tool[] = [];

  async connect(options?: McpClientOptions): Promise<void> {
    const command = options?.command ?? config.mcp.playwright.command;
    const args = options?.args ?? config.mcp.playwright.args;

    const env: Record<string, string> = {
      ...process.env,
      PLAYWRIGHT_MCP_HEADLESS: String(config.mcp.playwright.headless),
      ...options?.env,
    };

    log.info({ command, args }, 'Connecting to Playwright MCP server');

    this.transport = new StdioClientTransport({
      command,
      args,
      env,
    });

    this.client = new Client(
      { name: 'ai-playwright-framework', version: '1.0.0' },
      { capabilities: {} },
    );

    await this.client.connect(this.transport);

    const { tools } = await this.client.listTools();
    this.tools = tools;
    log.info({ toolCount: tools.length, tools: tools.map((t) => t.name) }, 'MCP tools discovered');
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.transport = null;
      this.tools = [];
      log.info('Disconnected from Playwright MCP server');
    }
  }

  getTools(): Tool[] {
    return this.tools;
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    if (!this.client) throw new Error('MCP client not connected');

    const trace = getTraceStore();
    trace.record({
      type: 'mcp_tool_call',
      data: { name, arguments: args },
    });

    log.debug({ tool: name }, 'Calling MCP tool');

    const result = await this.client.callTool({ name, arguments: args });

    trace.record({
      type: 'mcp_tool_result',
      data: { name, result: summarizeResult(result) },
    });

    return result;
  }

  /**
   * Navigate using Playwright MCP browser_navigate tool.
   */
  async navigate(url: string): Promise<unknown> {
    return this.callTool('browser_navigate', { url });
  }

  /**
   * Capture accessibility snapshot for AI reasoning.
   */
  async snapshot(): Promise<string> {
    const result = (await this.callTool('browser_snapshot', {})) as {
      content?: Array<{ type: string; text?: string }>;
    };
    const text = result?.content?.find((c) => c.type === 'text')?.text ?? JSON.stringify(result);
    return text;
  }

  /**
   * Execute a browser action via MCP (click, type, etc.).
   */
  async browserAction(
    toolName: string,
    params: Record<string, unknown>,
  ): Promise<unknown> {
    return this.callTool(toolName, params);
  }
}

function summarizeResult(result: unknown): unknown {
  if (typeof result !== 'object' || result === null) return result;
  const r = result as { content?: unknown[] };
  if (Array.isArray(r.content)) {
    return {
      contentCount: r.content.length,
      preview: r.content
        .slice(0, 2)
        .map((c) =>
          typeof c === 'object' && c !== null && 'text' in c
            ? String((c as { text: string }).text).slice(0, 500)
            : c,
        ),
    };
  }
  return result;
}

let sharedClient: PlaywrightMcpClient | null = null;

export async function getMcpClient(): Promise<PlaywrightMcpClient> {
  if (!sharedClient) {
    sharedClient = new PlaywrightMcpClient();
    await sharedClient.connect();
  }
  return sharedClient;
}

export async function closeMcpClient(): Promise<void> {
  if (sharedClient) {
    await sharedClient.disconnect();
    sharedClient = null;
  }
}
