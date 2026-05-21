# Troubleshooting FAQ

## Tests pass locally but fail in CI

- CI uses `retries: 2` — check if test is flaky in `reports/flakiness/history.json`
- Verify `BASE_URL` and `TEST_ENV` match your target environment
- Run with trace: `TRACE=on pnpm test`

## Locator not found

1. Run `pnpm test:ui` and inspect with Pick Locator
2. Prefer `getByRole` or `getByTestId` — ask devs to add `data-testid`
3. Run self-heal: `pnpm heal tests/e2e/my-test.spec.ts "locator error"`

## Auth setup projects fail

- Ensure `ADMIN_USERNAME` / `ADMIN_PASSWORD` (etc.) are in `.env`
- Customize login flow in `tests/auth.setup.ts` for your app
- Auth projects skip automatically when credentials are missing

## Flaky tests blocking PR

1. Add test name pattern to `config/quarantine.json`
2. Run quarantined tests separately: `pnpm test:quarantine`
3. Use AI analysis: failure analyzer categorizes flake vs bug

## Third-party scripts causing failures

- `BLOCK_THIRD_PARTY=true` (default) blocks analytics/ads
- Set `BLOCK_THIRD_PARTY=false` to debug integration issues

## Visual snapshot mismatch

```bash
pnpm exec playwright test tests/e2e/visual.spec.ts --update-snapshots
```

## Accessibility violations

- Run `pnpm test:a11y`
- Adjust `WCAG_LEVEL` or exclude dynamic regions in `axe-check.ts`

## MCP / AI tests not working

- Verify `ANTHROPIC_API_KEY` or `OPENAI_API_KEY`
- Ensure `@playwright/mcp` can spawn: `npx @playwright/mcp@latest`
- Check `reports/ai-traces/*.jsonl` for LLM/MCP logs

## Slack notifications not sending

- Set `SLACK_WEBHOOK_URL` in CI secrets
- Notifications only fire on failures
