import type { ItemSummary } from '@gct/contracts/items';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { mockFetchJson, renderWithProviders } from '@/testing/test-utils';

import { SectionList } from './section-list';

const item = (overrides: Partial<ItemSummary> & Pick<ItemSummary, 'id' | 'name'>): ItemSummary => ({
  type: 'Melee Mod',
  rarity: 'Rare',
  section: { slug: 'update-2', name: 'Update 2', releasedOn: '2020-01-15' },
  bestSource: null,
  owned: false,
  ...overrides,
});

const items = [
  item({ id: 1, name: 'Sharpened Edge', owned: true }),
  item({ id: 2, name: 'Steady Aim' }),
  item({ id: 3, name: 'Starter Plating', section: null }),
];

describe('SectionList', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('groups items by section, newest first, with owned counts', async () => {
    vi.stubGlobal('fetch', vi.fn(mockFetchJson(items)));
    renderWithProviders(<SectionList />);

    const summaries = await screen.findAllByText(/Update 2|Unknown update/);
    expect(summaries.map((element) => element.textContent)).toEqual(['Update 2', 'Unknown update']);
    expect(screen.getByText('1 of 2 owned')).toBeDefined();
  });

  it('hides owned items when "Missing only" is on', async () => {
    vi.stubGlobal('fetch', vi.fn(mockFetchJson(items)));
    renderWithProviders(<SectionList />);

    await screen.findByText('Sharpened Edge');
    fireEvent.click(screen.getByLabelText('Missing only'));
    expect(screen.queryByText('Sharpened Edge')).toBeNull();
    expect(screen.getByText('Steady Aim')).toBeDefined();
  });
});
