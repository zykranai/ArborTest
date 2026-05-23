# ArborTest — Vision

**Natural language and structured intent in. Deterministic Playwright out. MCP agents on the accessibility tree.**

ArborTest is an open-source framework for AI-native UI testing. It sits **above** Playwright and `@playwright/mcp` — it does not replace them.

## Problem

Teams want:

- Tests authored in **human language** or **structured intent** (not only TypeScript)
- **Deterministic CI** (compiled Playwright, not flaky LLM clicks)
- **AI agents** that see the page like assistive tech (a11y tree), not screenshots
- **Self-healing** when the DOM changes
- A **production harness** (auth, CI, flakiness, reporting) out of the box

## Solution

| Mode        | Runtime         | Use case                                |
| ----------- | --------------- | --------------------------------------- |
| **Compile** | Playwright Test | PR gates, regression, fast feedback     |
| **Agent**   | MCP + LLM       | Exploration, healing, authoring         |
| **Hybrid**  | Both            | Agent drafts → compiler → CI owns truth |

## Core artifacts

1. **Intent Schema v1** (`specs/intent/*.intent.yaml`) — agent-agnostic, versioned
2. **NL specs** (`specs/natural-language/*.nl.yaml`) — human-friendly authoring
3. **Compiled tests** (`tests/compiled/`) — generated Playwright, CI source of truth
4. **MCP bridge** — `@playwright/mcp` for browser control via accessibility snapshots

## Principles

- **Tree-native:** prefer role, label, test-id locators; no vision models required
- **CI owns truth:** compiled Playwright is the contract; agents propose, compiler commits
- **Pluggable LLM:** Anthropic primary, OpenAI fallback; MCP drivers extensible
- **No vendor lock-in:** intent files are yours; swap agents or models freely

## What we are not

- Not a replacement for Playwright Test
- Not a fork of `@playwright/mcp`
- Not a record-and-playback tool without compilation

## Roadmap

- [x] Intent Schema v1 + validator
- [x] NL compiler + MCP orchestrator + self-healer
- [ ] Intent → compiler (direct, not only NL YAML)
- [ ] Dual-mode diff report (compiled vs agent)
- [ ] `pnpm create arbortest` scaffold CLI
- [ ] Plugin API for alternate MCP drivers
