import { createHmac } from 'node:crypto';

/**
 * Generate TOTP code for 2FA test accounts (RFC 6238).
 * Store TOTP_SECRET in env — never commit secrets.
 */
export function generateTotp(secret: string, window = 0): string {
  const epoch = Math.floor(Date.now() / 1000);
  const counter = Math.floor(epoch / 30) + window;
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64BE(BigInt(counter));

  const key = Buffer.from(secret.replace(/\s/g, ''), 'base64');
  const hmac = createHmac('sha1', key).update(buffer).digest();
  const offset = hmac[hmac.length - 1]! & 0x0f;
  const code =
    ((hmac[offset]! & 0x7f) << 24) |
    ((hmac[offset + 1]! & 0xff) << 16) |
    ((hmac[offset + 2]! & 0xff) << 8) |
    (hmac[offset + 3]! & 0xff);

  return String(code % 1_000_000).padStart(6, '0');
}
