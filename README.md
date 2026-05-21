# AI-Powered Playwright MCP Test Framework

Production-grade UI automation framework where AI agents (Claude/GPT via MCP) can autonomously **author**, **execute**, **self-heal**, and **analyze** UI tests. Write tests in natural language; compile and run them deterministically with Playwright.

## Architecture

```mermaid
flowchart TB
    NL[Natural Language Specs\nspecs/*.nl.yaml] --> Compiler[NL Compiler\n+ Claude/GPT]
    NL --> Orchestrator[AI Orchestrator]
    Compiler --> PW[Playwright Tests\ntests/compiled/]
    Orchestrator --> MCP[MCP Client]
    MCP --> PWMCP["@playwright/mcp\n(accessibility tree)"]
    PWMCP --> Browser[Browser]
    PW --> Runner[Playwright Test Runner]
    Runner --> Browser
    Orchestrator --> Healer[Self-Healer]
    Healer --> MCP
    Runner --> Reports[Allure + HTML + AI Trace]
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Language | TypeScript (Node 20+) |
| Test Runner | `@playwright/test` |
| AI Orchestration | `@modelcontextprotocol/sdk` |
| Browser MCP | `@playwright/mcp` (accessibility tree, not screenshots) |
| LLM | Anthropic Claude (primary), OpenAI (fallback) |
| Validation | Zod |
| Logging | Pino |
| Reporting | Allure, Playwright HTML, custom AI-trace |
| CI | GitHub Actions |
| Package Manager | pnpm |

## Project Structure

```
testFramework/
├── .github/workflows/ci.yml
├── .husky/pre-commit
├── config/default.json          # Framework defaults
├── mcp.json                     # MCP server configuration
├── specs/natural-language/      # Natural language test specs (*.nl.yaml)
├── src/
│   ├── ai/                      # Orchestrator, prompts, LLM providers
│   ├── compiler/                # NL → Playwright compiler
│   ├── core/                    # Config, logger, Zod schemas
│   ├── healing/                 # Self-healing engine
│   ├── mcp/                     # MCP client, bridge, framework server
│   ├── reporting/               # AI-trace reporter, Allure bridge
│   ├── runner/                  # AI test runner
│   └── bin/                     # CLI entry points
├── tests/
│   ├── e2e/                     # Hand-written Playwright tests
│   ├── compiled/                # AI-generated Playwright tests
│   └── fixtures/
└── reports/                     # Generated reports (gitignored)
```

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- [Allure CLI](https://allurereport.org/docs/install/) (optional, for Allure reports)

### Install

```bash
cd /Users/rajat/Documents/testFramework
pnpm install
pnpm exec playwright install
cp .env.example .env
# Add ANTHROPIC_API_KEY and/or OPENAI_API_KEY
```

### Run Playwright Tests (deterministic)

```bash
pnpm test
pnpm report:open    # Playwright HTML report
pnpm report:allure  # Generate Allure report
```

### Compile Natural Language → Playwright

```bash
pnpm compile specs/natural-language/playwright-docs.nl.yaml
pnpm test tests/compiled/
```

### Run AI + MCP Execution (live browser via accessibility tree)

```bash
pnpm test:ai specs/natural-language/playwright-docs.nl.yaml
# Modes: --mode=mcp | compile | both (default)
```

### Self-Heal a Failing Test

```bash
pnpm heal tests/e2e/playwright-docs.spec.ts "locator not found"
```

## Natural Language Spec Format

```yaml
name: My Test
description: Optional description
baseUrl: https://example.com
steps:
  - action: navigate
    description: Open homepage
    value: /
  - action: click
    description: Click login button
    target: Login
  - action: fill
    description: Enter email
    target: email
    value: user@example.com
  - action: assert
    description: Dashboard visible
    value: Welcome
```

Supported actions: `navigate`, `click`, `fill`, `select`, `check`, `uncheck`, `hover`, `press`, `wait`, `assert`, `screenshot`, `custom`.

## MCP Integration

### Playwright MCP (browser automation)

Configured in `mcp.json` — drives the browser via **accessibility snapshots**:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    }
  }
}
```

### Framework MCP Server (compile, heal, capabilities)

```bash
pnpm build
node dist/mcp/framework-server.js
```

Exposes tools: `compile_natural_language_spec`, `heal_playwright_test`, `list_framework_capabilities`.

## LLM Providers

| Provider | Env Var | Role |
|----------|---------|------|
| Anthropic | `ANTHROPIC_API_KEY` | Primary (`LLM_PROVIDER=anthropic`) |
| OpenAI | `OPENAI_API_KEY` | Fallback (`LLM_FALLBACK_PROVIDER=openai`) |

The provider chain automatically falls back if the primary fails.

## Reporting

| Report | Location | Command |
|--------|----------|---------|
| Playwright HTML | `reports/playwright-html/` | `pnpm report:open` |
| Allure | `reports/allure-report/` | `pnpm report:allure` |
| AI Trace (JSONL + HTML) | `reports/ai-traces/` | Auto on AI/MCP runs |

## CI

GitHub Actions runs lint, typecheck, build, Playwright tests (chromium), and optional AI compilation when API keys are configured. Artifacts: HTML report, Allure results, AI traces.

## Development

```bash
pnpm lint
pnpm format
pnpm typecheck
pnpm build
```

Pre-commit hooks (Husky + lint-staged) run ESLint and Prettier on staged files.

## License

MIT
