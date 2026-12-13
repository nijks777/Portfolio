import path from 'path';

/**
 * Where live content lives. Set DATA_DIR to a folder outside the git checkout
 * in production (e.g. /var/lib/portfolio-data) so a `git pull` or a fresh
 * deploy can never touch it. Defaults to ./data, which is gitignored.
 */
export const DATA_DIR = path.resolve(
  process.env.DATA_DIR || path.join(process.cwd(), 'data')
);

/** Committed defaults, used until the first save from the admin portal. */
export const SEED_DIR = path.join(process.cwd(), 'content', 'seed');

export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
export const BACKUP_DIR = path.join(DATA_DIR, 'backups');

/** The resume that ships with the repo, used until one is uploaded. */
export const DEFAULT_RESUME = path.join(
  process.cwd(),
  'public',
  'documents',
  'Jalaj_Sharma_Resume.pdf'
);
export const UPLOADED_RESUME = path.join(UPLOAD_DIR, 'resume.pdf');
