import { NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/admin/auth';
import { guardAdminApi } from '@/lib/admin/guard';

export async function POST(req: Request) {
  const blocked = await guardAdminApi(req, { requireSession: false });
  if (blocked) return blocked;
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
