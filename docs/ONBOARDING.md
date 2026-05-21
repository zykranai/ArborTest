# Onboarding Guide

## Prerequisites

- Node.js 20+
- pnpm 9+
- API keys for AI features (optional): `ANTHROPIC_API_KEY` or `OPENAI_API_KEY`

## Setup (5 minutes)

```bash
git clone <repo>
cd testFramework
pnpm install
pnpm exec playwright install
cp .env.example .env
```

## Run your first test

```bash
# Fast smoke suite
pnpm test:smoke

# Interactive UI mode (best for learning)
pnpm test:ui

# Single file
pnpm exec playwright test tests/e2e/playwright-docs.spec.ts
```

## Add a new test

1. Create a Page Object in `tests/pages/my-feature.page.ts` extending `BasePage`
2. Add spec in `tests/e2e/my-feature.spec.ts` using `test-fixture.ts`
3. Tag appropriately: `@smoke`, `@regression`, `@critical-path`
4. Prefer API setup via `api` fixture over UI clicks for data prep

See [ADDING-A-TEST.md](./ADDING-A-TEST.md).

## Auth tests

Set credentials in `.env`, then:

```bash
pnpm auth:setup
```

Write authenticated specs as `*.admin.spec.ts` or `*.user.spec.ts`.

## Natural language tests

```bash
pnpm compile specs/natural-language/my-test.nl.yaml
pnpm test tests/compiled/
```

## Key conventions

- **Selectors:** `data-testid` > role > label > CSS > XPath
- **No hard sleeps:** use `await expect(locator).toBeVisible()`
- **Isolation:** each test creates its own data via factories
- **API first:** login and seed data via `ApiClient`, not UI
