/**
 * Server-side checks used by every admin page and admin API route.
 * The proxy only routes the admin subdomain; these are what actually protect
 * the content.
 */
import { cookies, headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from './auth';

function requestHost(h: Headers) {
  return (h.get('x-forwarded-host') ?? h.get('host') ?? '')
    .split(',')[0]
    .trim()
    .toLowerCase();
}

/** With ADMIN_HOST set, admin only answers on that host. */
function onAdminHost(h: Headers) {
  const adminHost = process.env.ADMIN_HOST?.trim().toLowerCase();
  if (!adminHost) return true;
  return requestHost(h).split(':')[0] === adminHost.split(':')[0];
}

export function clientIp(h: Headers) {
  return (
    h.get('x-forwarded-for')?.split(',')[0].trim() ||
    h.get('x-real-ip') ||
    'unknown'
  );
}

export async function isAdmin() {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

/** For admin pages: 404 off the admin host, login page when signed out. */
export async function requireAdminPage() {
  if (!onAdminHost(await headers())) notFound();
  if (!(await isAdmin())) redirect('/admin/login');
}

export async function assertAdminHost() {
  if (!onAdminHost(await headers())) notFound();
}

/**
 * For admin API routes. Returns a response to send back when the request is
 * not allowed, or null when it may go ahead.
 *
 * State-changing requests must also come from the same origin (the cookie is
 * SameSite=Strict as well; this is the second lock).
 */
export async function guardAdminApi(
  req: Request,
  { requireSession = true } = {}
): Promise<NextResponse | null> {
  const h = await headers();
  if (!onAdminHost(h)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const origin = h.get('origin');
    let originHost = '';
    try {
      originHost = origin ? new URL(origin).host.toLowerCase() : '';
    } catch {
      originHost = '';
    }
    if (!originHost || originHost !== requestHost(h)) {
      return NextResponse.json({ error: 'Bad origin' }, { status: 403 });
    }
  }
  if (requireSession && !(await isAdmin())) {
    return NextResponse.json({ error: 'Please sign in again' }, { status: 401 });
  }
  return null;
}
