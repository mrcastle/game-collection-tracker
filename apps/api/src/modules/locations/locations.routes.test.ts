import type { LocationSummary } from '@gct/contracts/locations';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { createTestApp, itemSummary, TEST_GAME, type TestApp } from '#testing/test-app.ts';

const base = `/api/games/${TEST_GAME.slug}`;
const cave: LocationSummary = {
  id: 3,
  name: 'Test Cave',
  type: 'cave',
  itemCount: 1,
  ownedCount: 0,
};

describe('locations routes', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });
  afterAll(() => testApp.app.close());

  it('lists locations', async () => {
    vi.mocked(testApp.repositories.locations.list).mockResolvedValueOnce([cave]);
    const response = await testApp.app.inject(`${base}/locations`);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([cave]);
  });

  it('returns a location with the items it drops', async () => {
    const item = { ...itemSummary(), chance: 12.5 };
    vi.mocked(testApp.repositories.locations.get).mockResolvedValueOnce(cave);
    vi.mocked(testApp.repositories.items.listAtLocation).mockResolvedValueOnce([item]);
    const response = await testApp.app.inject(`${base}/locations/3`);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ...cave, items: [item] });
    expect(testApp.repositories.items.listAtLocation).toHaveBeenCalledWith(3, 'local');
  });

  it('returns 404 for an unknown location', async () => {
    const response = await testApp.app.inject(`${base}/locations/99`);
    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ message: 'Location not found' });
  });
});
