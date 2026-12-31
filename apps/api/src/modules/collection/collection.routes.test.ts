import type { GameDetail } from '@gct/contracts/games';
import type { ItemSummary } from '@gct/contracts/items';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { createTestApp, type TestApp } from '../../testing/test-app.ts';

describe('collection routes', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });
  afterEach(() => testApp.clearCollection());
  afterAll(() => testApp.close());

  const ownedCount = async () =>
    (await testApp.app.inject('/api/games/warframe')).json<GameDetail>().ownedCount;

  it('marks an item as owned and missing again', async () => {
    const id = await testApp.itemId('Sharpened Edge');

    const owned = await testApp.app.inject({ method: 'PUT', url: `/api/collection/items/${id}` });
    expect(owned.json()).toEqual({ itemId: id, owned: true });
    expect(await ownedCount()).toBe(1);

    const missing = await testApp.app.inject({
      method: 'DELETE',
      url: `/api/collection/items/${id}`,
    });
    expect(missing.json()).toEqual({ itemId: id, owned: false });
    expect(await ownedCount()).toBe(0);
  });

  it('hides owned items when only missing items are asked for', async () => {
    const id = await testApp.itemId('Steady Aim');
    await testApp.app.inject({ method: 'PUT', url: `/api/collection/items/${id}` });

    const response = await testApp.app.inject('/api/games/warframe/items?missing=true');
    expect(response.json<ItemSummary[]>().map((item) => item.name)).not.toContain('Steady Aim');
  });

  it('clears the collection of a game', async () => {
    const id = await testApp.itemId('Steady Aim');
    await testApp.app.inject({ method: 'PUT', url: `/api/collection/items/${id}` });

    const response = await testApp.app.inject({
      method: 'DELETE',
      url: '/api/games/warframe/collection',
    });
    expect(response.statusCode).toBe(204);
    expect(await ownedCount()).toBe(0);
  });

  it('returns 404 when the item does not exist', async () => {
    const response = await testApp.app.inject({
      method: 'PUT',
      url: '/api/collection/items/999999',
    });
    expect(response.statusCode).toBe(404);
  });
});
