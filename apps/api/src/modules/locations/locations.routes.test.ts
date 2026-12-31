import type { LocationDetail } from '@gct/contracts/items';
import type { LocationSummary } from '@gct/contracts/locations';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createTestApp, type TestApp } from '../../testing/test-app.ts';

describe('locations routes', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });
  afterAll(() => testApp.close());

  it('lists locations with item counts, most items first', async () => {
    const response = await testApp.app.inject('/api/games/warframe/locations');
    const locations = response.json<LocationSummary[]>();
    expect(locations[0]).toMatchObject({ name: 'Test Raider', type: 'enemy', itemCount: 2 });
  });

  it('filters by type', async () => {
    const response = await testApp.app.inject('/api/games/warframe/locations?type=syndicate');
    expect(response.json<LocationSummary[]>().map((location) => location.name)).toEqual([
      'Test Guild, Rank Two',
    ]);
  });

  it('returns the items of one location with their chance there', async () => {
    const list = await testApp.app.inject('/api/games/warframe/locations?q=raider');
    const raider = list.json<LocationSummary[]>()[0];
    const response = await testApp.app.inject(`/api/games/warframe/locations/${raider?.id}`);
    const location = response.json<LocationDetail>();
    expect(location.items.map((item) => [item.name, item.chance])).toEqual([
      ['Steady Aim', 12],
      ['Sharpened Edge', 0.5],
    ]);
  });
});
