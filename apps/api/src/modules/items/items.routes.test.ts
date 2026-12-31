import type { ItemDetail } from '@gct/contracts/items';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { createTestApp, itemSummary, TEST_GAME, type TestApp } from '#testing/test-app.ts';

const base = `/api/games/${TEST_GAME.slug}`;

describe('items routes', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });
  afterAll(() => testApp.app.close());

  it('lists items of one category', async () => {
    vi.mocked(testApp.repositories.items.list).mockResolvedValueOnce([itemSummary()]);
    const response = await testApp.app.inject(`${base}/items?category=things`);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([itemSummary()]);
    expect(testApp.repositories.items.list).toHaveBeenCalledWith(TEST_GAME.id, 'local', {
      category: 'things',
    });
  });

  it('searches with the trimmed query', async () => {
    const response = await testApp.app.inject(`${base}/search?q=%20edge%20`);
    expect(response.statusCode).toBe(200);
    expect(testApp.repositories.items.search).toHaveBeenCalledWith(TEST_GAME.id, 'local', 'edge');
  });

  it('rejects a search without a query', async () => {
    expect((await testApp.app.inject(`${base}/search?q=%20`)).statusCode).toBe(400);
  });

  it('returns an item with its sources and links', async () => {
    const item: ItemDetail = {
      ...itemSummary({ id: 5 }),
      sources: [{ locationId: 3, location: 'Test Cave', chance: 12.5 }],
      links: [{ label: 'Test Wiki', url: 'https://wiki.example/test-item' }],
    };
    vi.mocked(testApp.repositories.items.get).mockResolvedValueOnce(item);
    const response = await testApp.app.inject(`${base}/items/5`);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(item);
    expect(testApp.repositories.items.get).toHaveBeenCalledWith(TEST_GAME.id, 'local', 5);
  });

  it('returns 404 for an unknown item and 400 for a bad id', async () => {
    expect((await testApp.app.inject(`${base}/items/99`)).statusCode).toBe(404);
    expect((await testApp.app.inject(`${base}/items/abc`)).statusCode).toBe(400);
  });
});
