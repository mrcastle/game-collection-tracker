import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { createTestApp, TEST_GAME, type TestApp } from '#testing/test-app.ts';

const base = `/api/games/${TEST_GAME.slug}/collection`;

describe('collection routes', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });
  beforeEach(() => vi.clearAllMocks());
  afterAll(() => testApp.app.close());

  it('marks an item of the game as owned', async () => {
    vi.mocked(testApp.repositories.collection.itemExists).mockResolvedValueOnce(true);
    const response = await testApp.app.inject({ method: 'PUT', url: `${base}/items/5` });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ itemId: 5, owned: true });
    expect(testApp.repositories.collection.itemExists).toHaveBeenCalledWith(TEST_GAME.id, 5);
    expect(testApp.repositories.collection.markOwned).toHaveBeenCalledWith('local', 5);
  });

  it('returns 404 when the item is not in the game', async () => {
    const response = await testApp.app.inject({ method: 'PUT', url: `${base}/items/5` });
    expect(response.statusCode).toBe(404);
    expect(testApp.repositories.collection.markOwned).not.toHaveBeenCalled();
  });

  it('marks an item as missing', async () => {
    const response = await testApp.app.inject({ method: 'DELETE', url: `${base}/items/5` });
    expect(response.json()).toEqual({ itemId: 5, owned: false });
    expect(testApp.repositories.collection.markMissing).toHaveBeenCalledWith('local', 5);
  });

  it('clears the collection for one game', async () => {
    const response = await testApp.app.inject({ method: 'DELETE', url: base });
    expect(response.statusCode).toBe(204);
    expect(testApp.repositories.collection.clear).toHaveBeenCalledWith('local', TEST_GAME.id);
  });
});
