import { NextResponse } from 'next/server';
import { guardAdminApi } from '@/lib/admin/guard';
import { readCollection, writeCollection } from '@/lib/content/store';
import { COLLECTIONS, type CollectionName } from '@/lib/content/types';
import { ValidationError } from '@/lib/content/validate';

type Ctx = { params: Promise<{ collection: string }> };

async function collectionFrom(ctx: Ctx) {
  const { collection } = await ctx.params;
  return (COLLECTIONS as string[]).includes(collection)
    ? (collection as CollectionName)
    : null;
}

export async function GET(req: Request, ctx: Ctx) {
  const blocked = await guardAdminApi(req);
  if (blocked) return blocked;
  const name = await collectionFrom(ctx);
  if (!name) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(await readCollection(name), {
    headers: { 'Cache-Control': 'no-store' },
  });
}

/** Replaces a whole collection. The body is validated before it is saved. */
export async function PUT(req: Request, ctx: Ctx) {
  const blocked = await guardAdminApi(req);
  if (blocked) return blocked;
  const name = await collectionFrom(ctx);
  if (!name) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await req.json().catch(() => undefined);
  if (body === undefined) {
    return NextResponse.json({ error: 'The request was not valid JSON' }, { status: 400 });
  }
  try {
    return NextResponse.json(await writeCollection(name, body));
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error(`[admin] saving ${name} failed:`, error);
    return NextResponse.json({ error: 'Saving failed on the server' }, { status: 500 });
  }
}
