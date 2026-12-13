import { NextResponse, type NextRequest } from 'next/server';

/**
 * Routes the admin subdomain.
 *
 * With ADMIN_HOST set (e.g. admin.example.com):
 *   - on that host, anything outside /admin goes to /admin
 *   - on every other host, /admin answers 404
 * Without ADMIN_HOST (local dev), /admin simply works on any host.
 *
 * This is routing only. The session check lives in the admin pages and API
 * routes themselves (src/lib/admin/guard.ts).
 */
export function proxy(req: NextRequest) {
  const adminHost = process.env.ADMIN_HOST?.trim().toLowerCase().split(':')[0];
  if (!adminHost) return NextResponse.next();

  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '')
    .split(',')[0]
    .trim()
    .toLowerCase()
    .split(':')[0];
  const { pathname } = req.nextUrl;
  const isAdminPath = pathname === '/admin' || pathname.startsWith('/admin/');

  if (host === adminHost) {
    if (isAdminPath) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = '/admin';
    url.search = '';
    return NextResponse.redirect(url);
  }

  if (isAdminPath) {
    return new NextResponse('Not found', { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  // Pages only: API routes, build assets and static files skip the proxy.
  matcher: ['/((?!api/|_next/|.*\\..*).*)'],
};
