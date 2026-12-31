import { loadEnv } from '#config/env.ts';
import { fetchSnapshot, WFCD_ITEMS_VERSION } from '#integrations/warframe/snapshot.ts';

const fetched = await fetchSnapshot(loadEnv().DATA_DIR);
console.log(
  fetched.length > 0
    ? `Saved ${fetched.join(', ')} for WFCD ${WFCD_ITEMS_VERSION}.`
    : `All files for WFCD ${WFCD_ITEMS_VERSION} are already saved.`,
);
