import { NextResponse } from 'next/server';
import { guardAdminApi } from '@/lib/admin/guard';
import { saveImage } from '@/lib/content/media';
import { ValidationError } from '@/lib/content/validate';

/** Image upload. Returns the URL to put in a profile/project/timeline field. */
export async function POST(req: Request) {
  const blocked = await guardAdminApi(req);
  if (blocked) return blocked;
  try {
    const form = await req.formData();
    const url = await saveImage(form.get('file'));
    return NextResponse.json({ url });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('[admin] image upload failed:', error);
    return NextResponse.json({ error: 'Upload failed on the server' }, { status: 500 });
  }
}
