import { promises as fs } from 'fs';
import { NextResponse } from 'next/server';
import { resumeFile } from './media';
import { getProfile } from './store';

/** Streams the current resume, inline for viewing or as a download. */
export async function resumeResponse(disposition: 'inline' | 'attachment') {
  try {
    const found = await resumeFile();
    if (!found) {
      return NextResponse.json(
        { error: 'Resume file not found. Please contact the administrator.' },
        { status: 404 }
      );
    }
    const [data, profile] = await Promise.all([
      fs.readFile(found.file),
      getProfile(),
    ]);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${disposition}; filename="${profile.resumeFileName}"`,
        // Revalidate every time so a newly uploaded resume shows at once.
        'Cache-Control': 'no-cache',
        'Last-Modified': new Date(found.updatedAt).toUTCString(),
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Error serving resume:', error);
    return NextResponse.json(
      { error: 'Failed to load resume. Please try again later.' },
      { status: 500 }
    );
  }
}
