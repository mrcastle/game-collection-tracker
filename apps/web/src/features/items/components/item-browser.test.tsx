import type { GameDetail } from '@gct/contracts/games';
import type { ItemSummary } from '@gct/contracts/items';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { mockFetchRoutes, renderWithProviders } from '@/testing/test-utils';

import { ItemBrowser } from './item-browser';

const game: GameDetail = {
  slug: 'test-game',
  name: 'Test Game',
  attribution: '',
  itemCount: 3,
  ownedCount: 1,
  categories: [
    {
      slug: 'things',
      name: 'Things',
      itemCount: 3,
      ownedCount: 1,
      attributes: [
        { key: 'colour', label: 'Colour', kind: 'text', showInList: true, filterable: true },
        { key: 'notes', label: 'Notes', kind: 'list', showInList: false, filterable: false },
      ],
    },
  ],
  locationTypes: [],
};

const item = (overrides: Partial<ItemSummary> & Pick<ItemSummary, 'id' | 'name'>): ItemSummary => ({
  category: 'things',
  section: { slug: 'season-2', name: 'Season 2', releasedOn: '2025-01-01' },
  attributes: { colour: 'Blue' },
  bestSource: null,
  owned: false,
  ...overrides,
});

const items = [
  item({ id: 1, name: 'Blue Lamp', owned: true }),
  item({ id: 2, name: 'Red Lamp', attributes: { colour: 'Red' } }),
  item({ id: 3, name: 'Old Lamp', section: null }),
];

function renderBrowser() {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      mockFetchRoutes({
        '/api/games/test-game': game,
        '/api/games/test-game/items?category=things': items,
      }),
    ),
  );
  renderWithProviders(<ItemBrowser />, { route: '/games/test-game', path: '/games/:gameSlug' });
}

describe('ItemBrowser', () => {
  beforeEach(renderBrowser);
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('groups items by section, newest first, with owned counts', async () => {
    const summaries = await screen.findAllByText(/Season 2|Unsorted/);
    expect(summaries.map((element) => element.textContent)).toEqual(['Season 2', 'Unsorted']);
    expect(screen.getByText('1 of 2 owned')).toBeDefined();
  });

  it('shows the columns the category defines', async () => {
    const table = within((await screen.findAllByRole('table'))[0] as HTMLElement);
    expect(table.getByRole('columnheader', { name: 'Colour' })).toBeDefined();
    expect(table.queryByRole('columnheader', { name: 'Notes' })).toBeNull();
  });

  it('filters by an attribute the category marks as filterable', async () => {
    await screen.findByText('Blue Lamp');
    fireEvent.change(screen.getByLabelText('Colour'), { target: { value: 'Red' } });
    expect(screen.queryByText('Blue Lamp')).toBeNull();
    expect(screen.getByText('Red Lamp')).toBeDefined();
  });

  it('hides owned items when "Missing only" is on', async () => {
    await screen.findByText('Blue Lamp');
    fireEvent.click(screen.getByLabelText('Missing only'));
    expect(screen.queryByText('Blue Lamp')).toBeNull();
    expect(screen.getByText('Red Lamp')).toBeDefined();
  });
});
