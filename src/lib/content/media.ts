/**
 * Uploaded files: images for profile/projects/timeline, and the resume PDF.
 * Files are checked by their first bytes, not by the name or the browser's
 * claimed type, and get server-generated names.
 */
import { promises as fs } from 'fs';
import path from 'path';
import { randomBytes } from 'crypto';
import { DEFAULT_RESUME, UPLOADED_RESUME, UPLOAD_DIR } from './paths';
import { backupFile, serialised, writeFileAtomic } from './store';
import { ValidationError } from './validate';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_RESUME_BYTES = 10 * 1024 * 1024;

export const IMAGE_TYPES = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
} as const;

type ImageExt = keyof typeof IMAGE_TYPES;

function sniffImage(buf: Buffer): ImageExt | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return 'png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP')
    return 'webp';
  if (buf.toString('ascii', 0, 4) === 'GIF8') return 'gif';
  return null;
}

async function fileBuffer(file: unknown, max: number, label: string) {
  if (!(file instanceof File)) throw new ValidationError(`Choose a ${label} to upload`);
  if (file.size === 0) throw new ValidationError(`That ${label} is empty`);
  if (file.size > max) {
    throw new ValidationError(
      `That ${label} is too big. The limit is ${Math.round(max / 1024 / 1024)} MB`
    );
  }
  return Buffer.from(await file.arrayBuffer());
}

/** Saves an image and returns the public URL to store in content. */
export async function saveImage(file: unknown) {
  const buf = await fileBuffer(file, MAX_IMAGE_BYTES, 'image');
  const ext = sniffImage(buf);
  if (!ext) throw new ValidationError('Images must be JPG, PNG, WebP or GIF');
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}.${ext}`;
  await writeFileAtomic(path.join(UPLOAD_DIR, name), buf);
  return `/api/media/${name}`;
}

const MEDIA_NAME_RE = /^[a-z0-9-]+\.(jpg|png|webp|gif)$/;

export async function readMedia(name: string) {
  const match = MEDIA_NAME_RE.exec(name);
  if (!match) return null;
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, name));
    return { data, type: IMAGE_TYPES[match[1] as ImageExt] };
  } catch {
    return null;
  }
}

export async function saveResume(file: unknown) {
  const buf = await fileBuffer(file, MAX_RESUME_BYTES, 'PDF');
  if (buf.toString('ascii', 0, 5) !== '%PDF-') {
    throw new ValidationError('The resume must be a PDF file');
  }
  await serialised(async () => {
    await backupFile(UPLOADED_RESUME, 'resume', 10);
    await writeFileAtomic(UPLOADED_RESUME, buf);
  });
  return resumeInfo();
}

/** The uploaded resume if there is one, otherwise the committed default. */
export async function resumeFile() {
  for (const [file, source] of [
    [UPLOADED_RESUME, 'uploaded'],
    [DEFAULT_RESUME, 'default'],
  ] as const) {
    try {
      const stat = await fs.stat(file);
      return { file, source, size: stat.size, updatedAt: stat.mtime.toISOString() };
    } catch {
      // try the next one
    }
  }
  return null;
}

export async function resumeInfo() {
  const found = await resumeFile();
  return found
    ? { source: found.source, size: found.size, updatedAt: found.updatedAt }
    : null;
}
