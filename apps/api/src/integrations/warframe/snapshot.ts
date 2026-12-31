import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

/**
 * The WFCD data release the importer reads. Change it on purpose, then run
 * `npm run data:fetch` once to download the new files.
 */
export const WFCD_ITEMS_VERSION = '1.1276.76';

export const SNAPSHOT_FILES = ['Mods.json'] as const;
export type SnapshotFile = (typeof SNAPSHOT_FILES)[number];

function snapshotDir(dataDir: string): string {
  return resolve(dataDir, 'snapshots', 'warframe', WFCD_ITEMS_VERSION);
}

function snapshotUrl(file: SnapshotFile): string {
  return `https://cdn.jsdelivr.net/npm/@wfcd/items@${WFCD_ITEMS_VERSION}/data/json/${file}`;
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * Downloads each snapshot file that is not saved yet. Files already on disk are
 * never fetched again, so the source is called once per data version.
 * Returns the files it downloaded.
 */
export async function fetchSnapshot(dataDir: string): Promise<SnapshotFile[]> {
  const dir = snapshotDir(dataDir);
  await mkdir(dir, { recursive: true });
  const fetched: SnapshotFile[] = [];
  for (const file of SNAPSHOT_FILES) {
    const target = join(dir, file);
    if (await exists(target)) continue;
    const response = await fetch(snapshotUrl(file), {
      headers: { 'User-Agent': 'game-collection-tracker' },
    });
    if (!response.ok) throw new Error(`${file}: download failed with HTTP ${response.status}`);
    await writeFile(target, await response.text());
    fetched.push(file);
  }
  return fetched;
}

export async function readSnapshot(dataDir: string, file: SnapshotFile): Promise<unknown> {
  return JSON.parse(await readFile(join(snapshotDir(dataDir), file), 'utf8'));
}
