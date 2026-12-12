import { NextResponse } from 'next/server';
import { readMedia } from '@/lib/content/media';

/** Serves images uploaded from the admin portal (they live outside public/). */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const media = await readMedia(name);
  if (!media) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(media.data), {
    headers: {
      'Content-Type': media.type,
      // Names are unique per upload, so a file never changes under its URL.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
