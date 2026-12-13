/**
 * Admin authentication. One account, configured entirely from env:
 *
 *   ADMIN_USERNAME          the login name
 *   ADMIN_PASSWORD_HASH     scrypt hash from `npm run admin:hash-password`
 *                           (preferred; ADMIN_PASSWORD is a plain fallback)
 *   ADMIN_SESSION_SECRET    32+ random characters used to sign the cookie
 *
 * The session is a signed, expiring token in an httpOnly cookie. Nothing is
 * stored on disk.
 */
import { createHash, createHmac, scryptSync, timingSafeEqual } from 'crypto';

export const SESSION_COOKIE = 'portfolio_admin';
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export class AdminConfigError extends Error {}

function sha256(value: string) {
  return createHash('sha256').update(value, 'utf8').digest();
}

function safeEqualStrings(a: string, b: string) {
  // Hash first so the comparison is constant-time regardless of length.
  return timingSafeEqual(sha256(a), sha256(b));
}

function sessionSecret(): Buffer {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new AdminConfigError(
      'ADMIN_SESSION_SECRET must be set to at least 32 random characters'
    );
  }
  return Buffer.from(secret, 'utf8');
}

/** True when the env has everything the admin login needs. */
export function adminConfigured() {
  return Boolean(
    process.env.ADMIN_USERNAME &&
      (process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD) &&
      (process.env.ADMIN_SESSION_SECRET ?? '').length >= 32
  );
}

/**
 * Hash format: scrypt:N:r:p:saltBase64url:keyBase64url
 * Colons rather than `$`, because Next's .env loader expands `$NAME`.
 */
function verifyPasswordHash(password: string, stored: string) {
  const parts = stored.split(':');
  if (parts.length !== 6 || parts[0] !== 'scrypt') {
    throw new AdminConfigError('ADMIN_PASSWORD_HASH is not in the expected format');
  }
  const [, n, r, p, saltB64, keyB64] = parts;
  const expected = Buffer.from(keyB64, 'base64url');
  const actual = scryptSync(password, Buffer.from(saltB64, 'base64url'), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 256 * 1024 * 1024,
  });
  return expected.length > 0 && timingSafeEqual(actual, expected);
}

export function verifyCredentials(username: string, password: string) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  const plain = process.env.ADMIN_PASSWORD;
  if (!expectedUser || (!hash && !plain)) {
    throw new AdminConfigError(
      'ADMIN_USERNAME and ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) must be set'
    );
  }
  // Always check both so a wrong username takes as long as a wrong password.
  const userOk = safeEqualStrings(username, expectedUser);
  const passOk = hash
    ? verifyPasswordHash(password, hash)
    : safeEqualStrings(password, plain as string);
  return userOk && passOk;
}

interface SessionPayload {
  sub: string;
  exp: number;
}

function sign(data: string) {
  return createHmac('sha256', sessionSecret()).update(data).digest('base64url');
}

export function createSessionToken(username: string) {
  const payload: SessionPayload = {
    sub: username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string | undefined | null) {
  if (!token) return false;
  const [body, signature] = token.split('.');
  if (!body || !signature) return false;
  try {
    const expected = Buffer.from(sign(body));
    const given = Buffer.from(signature);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
      return false;
    }
    const payload = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8')
    ) as SessionPayload;
    return (
      payload.sub === process.env.ADMIN_USERNAME &&
      typeof payload.exp === 'number' &&
      payload.exp > Date.now() / 1000
    );
  } catch {
    return false;
  }
}

/* ---------- login throttling (in memory, per client IP) ---------- */

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const failures = new Map<string, { count: number; first: number }>();

/** Seconds until this IP may try again, or 0 if it may try now. */
export function loginLockedFor(ip: string) {
  const entry = failures.get(ip);
  if (!entry) return 0;
  const age = Date.now() - entry.first;
  if (age > WINDOW_MS) {
    failures.delete(ip);
    return 0;
  }
  return entry.count >= MAX_FAILURES ? Math.ceil((WINDOW_MS - age) / 1000) : 0;
}

export function recordLoginFailure(ip: string) {
  const entry = failures.get(ip);
  if (!entry || Date.now() - entry.first > WINDOW_MS) {
    failures.set(ip, { count: 1, first: Date.now() });
  } else {
    entry.count += 1;
  }
  // Keep the map from growing without bound under a spray of IPs.
  if (failures.size > 5000) {
    const oldest = failures.keys().next().value;
    if (oldest) failures.delete(oldest);
  }
}

export function clearLoginFailures(ip: string) {
  failures.delete(ip);
}
