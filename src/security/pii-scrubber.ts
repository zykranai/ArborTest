const PII_PATTERNS: Array<[RegExp, string]> = [
  [/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_REDACTED]'],
  [/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE_REDACTED]'],
  [/\b(?:\d{4}[-\s]?){3}\d{4}\b/g, '[CARD_REDACTED]'],
  [/(?:Bearer|token|api[_-]?key)\s+[A-Za-z0-9._-]+/gi, '[TOKEN_REDACTED]'],
  [/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN_REDACTED]'],
];

export function scrubPii(text: string): string {
  let result = text;
  for (const [pattern, replacement] of PII_PATTERNS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}
