#!/usr/bin/env node
/**
 * Custom MCP server exposing framework tools (compile, heal, run) to external AI clients.
 */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { readFileSync } from 'node:fs';
import { NaturalLanguageCompiler } from '../compiler/nl-compiler.js';
import { SelfHealer } from '../healing/self-healer.js';

const server = new Server(
  { name: 'ai-test-framework', version: '1.0.0' },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'compile_natural_language_spec',
      description: 'Compile a YAML natural-language test spec to Playwright TypeScript',
      inputSchema: {
        type: 'object',
        properties: { specPath: { type: 'string', description: 'Path to .nl.yaml spec' } },
        required: ['specPath'],
      },
    },
    {
      name: 'heal_playwright_test',
      description: 'Self-heal a failing Playwright test using AI + browser snapshot',
      inputSchema: {
        type: 'object',
        properties: {
          testPath: { type: 'string' },
          errorMessage: { type: 'string' },
        },
        required: ['testPath', 'errorMessage'],
      },
    },
    {
      name: 'list_framework_capabilities',
      description: 'List framework capabilities and configuration',
      inputSchema: { type: 'object', properties: {} },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'compile_natural_language_spec': {
      const specPath = String((args as { specPath?: string })?.specPath ?? '');
      const compiler = new NaturalLanguageCompiler();
      const outputPath = await compiler.compileFile(specPath);
      return {
        content: [{ type: 'text', text: `Compiled to: ${outputPath}` }],
      };
    }
    case 'heal_playwright_test': {
      const testPath = String((args as { testPath?: string })?.testPath ?? '');
      const errorMessage = String((args as { errorMessage?: string })?.errorMessage ?? '');
      const healer = new SelfHealer();
      const testCode = readFileSync(testPath, 'utf-8');
      const result = await healer.heal({ testCode, error: errorMessage, testPath });
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    }
    case 'list_framework_capabilities':
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                capabilities: [
                  'natural_language_compilation',
                  'mcp_browser_automation',
                  'self_healing',
                  'ai_trace_reporting',
                  'pluggable_llm_providers',
                ],
                providers: ['anthropic', 'openai'],
                mcpBrowser: '@playwright/mcp',
              },
              null,
              2,
            ),
          },
        ],
      };
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
