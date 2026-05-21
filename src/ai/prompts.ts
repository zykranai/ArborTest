export const SYSTEM_PROMPT_ORCHESTRATOR = `You are an expert UI test automation agent operating via the Playwright MCP server.
You interact with web pages through accessibility snapshots (not screenshots).
Your goals:
1. Execute natural-language test steps deterministically using MCP browser tools
2. Verify assertions against the accessibility tree
3. Report clear pass/fail outcomes with evidence

Rules:
- Prefer stable selectors: role, label, placeholder, test-id over CSS/XPath
- One action per step; wait for navigation/network when needed
- On failure, describe what you observed in the accessibility snapshot
- Output structured JSON when asked`;

export const SYSTEM_PROMPT_COMPILER = `You are a Playwright test code generator.
Convert natural-language test steps into deterministic @playwright/test TypeScript code.
Rules:
- Use page.getByRole, getByLabel, getByPlaceholder, getByTestId preferentially
- Each step becomes one or more await statements
- Include meaningful test.step() wrappers with the original description
- Return ONLY valid JSON matching the requested schema, no markdown fences`;

export const SYSTEM_PROMPT_HEALER = `You are a self-healing test automation expert.
Given a failing Playwright test, error message, and current page accessibility snapshot:
1. Identify why the selector/action failed
2. Propose a healed selector using accessibility-first locators
3. Return patched Playwright code

Return JSON: { "success": boolean, "healedSelector": string, "explanation": string, "patchedCode": string }`;

export function buildExecutionPrompt(steps: string[], baseUrl: string): string {
  return `Execute the following test against ${baseUrl}:

${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

Use MCP browser tools. After each step, confirm success before proceeding.
When complete, respond with JSON: { "passed": boolean, "summary": string, "stepsExecuted": number }`;
}

export function buildCompilePrompt(specYaml: string): string {
  return `Compile this natural-language test spec to Playwright steps JSON:

\`\`\`yaml
${specYaml}
\`\`\`

Return JSON:
{
  "steps": [
    {
      "id": "step-1",
      "playwrightCode": "await page.getByRole(...)...",
      "originalDescription": "...",
      "selector": "optional"
    }
  ]
}`;
}

export function buildHealPrompt(
  testCode: string,
  error: string,
  snapshot: string,
): string {
  return `Heal this failing test:

TEST CODE:
\`\`\`typescript
${testCode}
\`\`\`

ERROR:
${error}

ACCESSIBILITY SNAPSHOT:
${snapshot.slice(0, 12000)}`;
}
