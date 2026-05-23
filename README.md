# ArborTest

**Natural language & structured intent in. Deterministic Playwright out. MCP agents on the accessibility tree.**

Open-source framework for AI-native UI testing — built on [Playwright](https://playwright.dev) and [`@playwright/mcp`](https://github.com/microsoft/playwright-mcp). See [VISION.md](./VISION.md) for philosophy and roadmap.

|                    |                                                    |
| ------------------ | -------------------------------------------------- |
| **Project folder** | `ArborTest`                                        |
| **npm package**    | `arbortest`                                        |
| **CLI**            | `arbortest`, `arbortest-compile`, `arbortest-heal` |

## Quick start

```bash
# Prerequisites: Node.js 20+
cd ArborTest
pnpm install          # or: ./node_modules/.bin/... if pnpm not on PATH
pnpm exec playwright install --with-deps chromium
cp .env.example .env    # optional: LLM keys for AI features

pnpm test:smoke         # 3 smoke tests against playwright.dev
pnpm doctor             # health check
pnpm validate:intent specs/intent/playwright-docs.intent.yaml
```

## What works out of the box

| Feature                          | Command                                                  | Needs API key?            |
| -------------------------------- | -------------------------------------------------------- | ------------------------- |
| Smoke e2e tests                  | `pnpm test:smoke`                                        | No                        |
| Full e2e (chromium)              | `pnpm exec playwright test tests/e2e --project=chromium` | No                        |
| Intent validation                | `pnpm validate:intent <file>`                            | No                        |
| HTML / Allure / AI trace reports | `pnpm test` (after run)                                  | No                        |
| NL compile → Playwright          | `pnpm compile specs/natural-language/*.nl.yaml`          | Yes                       |
| MCP agent run                    | `pnpm test:ai specs/...`                                 | Yes                       |
| Self-heal                        | `pnpm heal <spec.ts> "error"`                            | Yes                       |
| Multi-role auth                  | `pnpm auth:setup`                                        | App credentials in `.env` |

## Intent Schema v1 (AI-generic tests)

Agent-agnostic test format — same spec for compile mode or MCP agent mode:

```yaml
intentVersion: '1.0'
id: my-flow
name: Login smoke
steps:
  - kind: navigate
    description: Open login
    value: /login
```

Validate: `pnpm validate:intent specs/intent/my-flow.intent.yaml`

## Architecture

```
Intent / NL specs  →  Compiler (LLM)  →  tests/compiled/*.spec.ts  →  Playwright CI
                   →  MCP Orchestrator  →  @playwright/mcp  →  Browser (a11y tree)
```

## Scripts

| Script                 | Purpose                            |
| ---------------------- | ---------------------------------- |
| `pnpm test:smoke`      | PR-fast smoke (`@smoke`, chromium) |
| `pnpm test:regression` | Full regression tag                |
| `pnpm test:ui`         | Playwright UI mode                 |
| `pnpm doctor`          | Environment health check           |
| `pnpm validate:intent` | Validate `.intent.yaml` files      |
| `pnpm compile`         | NL YAML → Playwright TS            |
| `pnpm test:ai`         | Live MCP + AI execution            |

## Docs

- [VISION.md](./VISION.md) — product vision
- [docs/PRODUCTION-CHECKLIST.md](./docs/PRODUCTION-CHECKLIST.md) — enterprise feature map
- [docs/ONBOARDING.md](./docs/ONBOARDING.md) — contributor onboarding
- [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) — common issues

## Troubleshooting

| Issue                       | Fix                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------ |
| `pnpm: command not found`   | `export PATH="$HOME/Library/pnpm/bin:$PATH"` or use `./node_modules/.bin/playwright` |
| Visual test fails first run | `pnpm exec playwright test tests/e2e/visual.spec.ts --update-snapshots`              |
| Auth setup fails            | Leave credentials empty — setups skip automatically                                  |
| AI features fail            | Set `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` in `.env`                                |

## License

MIT
