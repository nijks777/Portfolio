import { NextResponse } from 'next/server';
import { guardAdminApi } from '@/lib/admin/guard';
import { resumeInfo, saveResume } from '@/lib/content/media';
import { ValidationError } from '@/lib/content/validate';

export async function GET(req: Request) {
  const blocked = await guardAdminApi(req);
  if (blocked) return blocked;
  return NextResponse.json(await resumeInfo(), {
    headers: { 'Cache-Control': 'no-store' },
  });
}

/** Replaces the resume PDF. The previous one is kept in the backups folder. */
export async function POST(req: Request) {
  const blocked = await guardAdminApi(req);
  if (blocked) return blocked;
  try {
    const form = await req.formData();
    return NextResponse.json(await saveResume(form.get('file')));
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('[admin] resume upload failed:', error);
    return NextResponse.json({ error: 'Upload failed on the server' }, { status: 500 });
  }
}
