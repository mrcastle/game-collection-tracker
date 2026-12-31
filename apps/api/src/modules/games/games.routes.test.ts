import type { GameDetail } from '@gct/contracts/games';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { createTestApp, TEST_GAME, type TestApp } from '#testing/test-app.ts';

const detail: GameDetail = {
  slug: TEST_GAME.slug,
  name: 'Test Game',
  attribution: 'Data from the test source.',
  itemCount: 2,
  ownedCount: 1,
  categories: [
    {
      slug: 'things',
      name: 'Things',
      itemCount: 2,
      ownedCount: 1,
      attributes: [
        { key: 'colour', label: 'Colour', kind: 'text', showInList: true, filterable: true },
      ],
    },
  ],
  locationTypes: [{ slug: 'cave', name: 'Cave' }],
};

describe('games routes', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });
  afterAll(() => testApp.app.close());

  it('lists games', async () => {
    vi.mocked(testApp.repositories.games.list).mockResolvedValueOnce([
      { slug: TEST_GAME.slug, name: 'Test Game' },
    ]);
    const response = await testApp.app.inject('/api/games');
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([{ slug: TEST_GAME.slug, name: 'Test Game' }]);
  });

  it('returns a game for the current user', async () => {
    vi.mocked(testApp.repositories.games.getDetail).mockResolvedValueOnce(detail);
    const response = await testApp.app.inject(`/api/games/${TEST_GAME.slug}`);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(detail);
    expect(testApp.repositories.games.getDetail).toHaveBeenCalledWith(TEST_GAME.id, 'local');
  });

  it('returns 404 for an unknown game on every game route', async () => {
    for (const path of ['', '/items', '/search?q=x', '/items/1', '/locations', '/locations/1']) {
      const response = await testApp.app.inject(`/api/games/unknown${path}`);
      expect(response.statusCode, path).toBe(404);
      expect(response.json()).toEqual({ message: 'Game not found' });
    }
  });
});
