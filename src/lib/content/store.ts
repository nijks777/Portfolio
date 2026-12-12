/**
 * File-backed content store. No database: each collection is a JSON file.
 *
 * Reads go to DATA_DIR first and fall back to the committed seed, so a fresh
 * checkout renders the site as-is. Writes are atomic (temp file + rename),
 * serialised per process, and keep rolling backups in DATA_DIR/backups.
 *
 * Server-only: this imports `fs`.
 */
import { promises as fs } from 'fs';
import path from 'path';
import { BACKUP_DIR, DATA_DIR, SEED_DIR } from './paths';
import type { CollectionMap, CollectionName } from './types';
import { validators } from './validate';

const BACKUPS_PER_FILE = 30;

function livePath(name: CollectionName) {
  return path.join(DATA_DIR, `${name}.json`);
}

async function readJson(file: string): Promise<unknown> {
  return JSON.parse(await fs.readFile(file, 'utf8'));
}

export async function readCollection<K extends CollectionName>(
  name: K
): Promise<CollectionMap[K]> {
  const validate = validators[name];
  try {
    return validate(await readJson(livePath(name)));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      // A broken live file should never take the public site down. Serve the
      // seed and say so loudly; the last good copy is in DATA_DIR/backups.
      console.error(
        `[content] ${livePath(name)} could not be read, serving the seed instead:`,
        error
      );
    }
  }
  return validate(await readJson(path.join(SEED_DIR, `${name}.json`)));
}

/** True once the admin portal has saved this collection at least once. */
export async function hasLiveCopy(name: CollectionName) {
  try {
    await fs.access(livePath(name));
    return true;
  } catch {
    return false;
  }
}

let writeQueue: Promise<unknown> = Promise.resolve();

/** Runs file writes one at a time so two saves can't interleave. */
export function serialised<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => undefined);
  return run;
}

export async function writeFileAtomic(file: string, data: string | Buffer) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, data);
  await fs.rename(tmp, file);
}

/** Copies `file` into the backup folder and prunes old copies. */
export async function backupFile(file: string, prefix: string, keep = BACKUPS_PER_FILE) {
  try {
    await fs.access(file);
  } catch {
    return;
  }
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const ext = path.extname(file);
  await fs.copyFile(file, path.join(BACKUP_DIR, `${prefix}-${stamp}${ext}`));

  const mine = (await fs.readdir(BACKUP_DIR))
    .filter((f) => f.startsWith(`${prefix}-`) && f.endsWith(ext))
    .sort();
  for (const old of mine.slice(0, Math.max(0, mine.length - keep))) {
    await fs.rm(path.join(BACKUP_DIR, old), { force: true });
  }
}

export async function writeCollection<K extends CollectionName>(
  name: K,
  input: unknown
): Promise<CollectionMap[K]> {
  const value = validators[name](input) as CollectionMap[K];
  await serialised(async () => {
    const file = livePath(name);
    await backupFile(file, name);
    await writeFileAtomic(file, JSON.stringify(value, null, 2) + '\n');
  });
  return value;
}

export const getProfile = () => readCollection('profile');
export const getProjects = () => readCollection('projects');
export const getTimeline = () => readCollection('timeline');
export const getCertificates = () => readCollection('certificates');
export const getFocus = () => readCollection('focus');
