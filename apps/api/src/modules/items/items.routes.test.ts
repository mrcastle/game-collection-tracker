import type { ItemDetail, ItemSummary } from '@gct/contracts/items';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createTestApp, type TestApp } from '../../testing/test-app.ts';

describe('items routes', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });
  afterAll(() => testApp.close());

  it('lists items with their best source', async () => {
    const response = await testApp.app.inject('/api/games/warframe/items');
    expect(response.statusCode).toBe(200);
    const items = response.json<ItemSummary[]>();
    expect(items.map((item) => item.name)).toEqual([
      'Sharpened Edge',
      'Starter Plating',
      'Steady Aim',
      'Upcoming Mod',
    ]);
    expect(items[0]?.bestSource).toMatchObject({
      location: 'Moon/Crater (Defense), Rotation C',
      locationType: 'mission',
      chance: 2.25,
    });
  });

  it('filters by type', async () => {
    const response = await testApp.app.inject('/api/games/warframe/items?type=Primary%20Mod');
    expect(response.json<ItemSummary[]>().map((item) => item.name)).toEqual(['Steady Aim']);
  });

  it('finds items by name with a typo', async () => {
    const response = await testApp.app.inject('/api/games/warframe/search?q=sharpend%20edge');
    expect(response.json<ItemSummary[]>()[0]?.name).toBe('Sharpened Edge');
  });

  it('returns an item with all its sources', async () => {
    const id = await testApp.itemId('Steady Aim');
    const response = await testApp.app.inject(`/api/games/warframe/items/${id}`);
    const item = response.json<ItemDetail>();
    expect(item.sources.map((source) => source.location)).toEqual([
      'Test Guild, Rank Two',
      'Test Raider',
    ]);
  });

  it('returns 404 for an unknown game or item', async () => {
    expect((await testApp.app.inject('/api/games/unknown/items')).statusCode).toBe(404);
    expect((await testApp.app.inject('/api/games/warframe/items/999999')).statusCode).toBe(404);
  });
});
