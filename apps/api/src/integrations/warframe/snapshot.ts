import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The WFCD data release the importer reads. Change it on purpose, then run
 * `npm run data:fetch` once to download the new files.
 */
export const WFCD_ITEMS_VERSION = '1.1276.76';

export const SNAPSHOT_FILES = ['Mods.json'] as const;
export type SnapshotFile = (typeof SNAPSHOT_FILES)[number];

export const snapshotDir = fileURLToPath(
  new URL(`../../../data/snapshots/warframe/${WFCD_ITEMS_VERSION}/`, import.meta.url),
);

export function snapshotUrl(file: SnapshotFile): string {
  return `https://cdn.jsdelivr.net/npm/@wfcd/items@${WFCD_ITEMS_VERSION}/data/json/${file}`;
}

export async function readSnapshot(file: SnapshotFile): Promise<unknown> {
  return JSON.parse(await readFile(join(snapshotDir, file), 'utf8'));
}
