import { access, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { SNAPSHOT_FILES, snapshotDir, snapshotUrl, WFCD_ITEMS_VERSION } from './snapshot.ts';

/**
 * Downloads each snapshot file that is not saved yet. Files already on disk are
 * never fetched again, so the source is called once per data version.
 */
async function fetchSnapshot(): Promise<void> {
  await mkdir(snapshotDir, { recursive: true });
  for (const file of SNAPSHOT_FILES) {
    const target = join(snapshotDir, file);
    if (await exists(target)) {
      console.log(`${file}: already saved for ${WFCD_ITEMS_VERSION}, skipped.`);
      continue;
    }
    const response = await fetch(snapshotUrl(file), {
      headers: { 'User-Agent': 'game-collection-tracker' },
    });
    if (!response.ok) throw new Error(`${file}: download failed with HTTP ${response.status}`);
    await writeFile(target, await response.text());
    console.log(`${file}: saved for ${WFCD_ITEMS_VERSION}.`);
  }
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

await fetchSnapshot();
