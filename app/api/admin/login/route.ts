import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import {
  AdminConfigError,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  clearLoginFailures,
  createSessionToken,
  loginLockedFor,
  recordLoginFailure,
  verifyCredentials,
} from '@/lib/admin/auth';
import { clientIp, guardAdminApi } from '@/lib/admin/guard';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: Request) {
  const blocked = await guardAdminApi(req, { requireSession: false });
  if (blocked) return blocked;

  const ip = clientIp(await headers());
  const lockedFor = loginLockedFor(ip);
  if (lockedFor > 0) {
    return NextResponse.json(
      {
        error: `Too many attempts. Try again in ${Math.ceil(lockedFor / 60)} minutes.`,
      },
      { status: 429, headers: { 'Retry-After': String(lockedFor) } }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    username?: unknown;
    password?: unknown;
  };
  const username = typeof body.username === 'string' ? body.username : '';
  const password = typeof body.password === 'string' ? body.password : '';

  let ok = false;
  try {
    ok = Boolean(username && password) && verifyCredentials(username, password);
  } catch (error) {
    if (error instanceof AdminConfigError) {
      console.error('[admin] login is not configured:', error.message);
      return NextResponse.json(
        { error: 'Admin login is not set up on the server yet.' },
        { status: 503 }
      );
    }
    throw error;
  }

  if (!ok) {
    recordLoginFailure(ip);
    // Slow down guessing a little more on every failure.
    await sleep(600 + Math.floor(Math.random() * 400));
    return NextResponse.json(
      { error: 'Wrong username or password.' },
      { status: 401 }
    );
  }

  clearLoginFailures(ip);
  let token: string;
  try {
    token = createSessionToken(username);
  } catch (error) {
    if (error instanceof AdminConfigError) {
      console.error('[admin] login is not configured:', error.message);
      return NextResponse.json(
        { error: 'Admin login is not set up on the server yet.' },
        { status: 503 }
      );
    }
    throw error;
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}
