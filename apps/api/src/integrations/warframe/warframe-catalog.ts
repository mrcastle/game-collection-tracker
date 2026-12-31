import type { CatalogImport } from '#integrations/import-catalog.ts';

/** How Warframe appears in the app. The importer writes this to the database. */
export const WARFRAME_GAME: CatalogImport['game'] = {
  slug: 'warframe',
  name: 'Warframe',
  attribution:
    'Unofficial fan tool, not affiliated with or endorsed by Digital Extremes. ' +
    'Warframe content © Digital Extremes. Item data: WFCD (warframe-items). ' +
    'Update dates: WARFRAME Wiki, CC BY-NC-SA 3.0.',
};

export const MODS_CATEGORY: CatalogImport['categories'][number] = {
  slug: 'mods',
  name: 'Mods',
  attributes: [
    { key: 'type', label: 'Type', kind: 'text', showInList: true, filterable: true },
    { key: 'rarity', label: 'Rarity', kind: 'text', showInList: true, filterable: true },
    { key: 'polarity', label: 'Polarity', kind: 'text', showInList: false, filterable: false },
    {
      key: 'maxRankStats',
      label: 'At max rank',
      kind: 'list',
      showInList: false,
      filterable: false,
    },
  ],
};

export const WARFRAME_LOCATION_TYPES = [
  { slug: 'enemy', name: 'Enemy' },
  { slug: 'mission', name: 'Mission' },
  { slug: 'syndicate', name: 'Syndicate or vendor' },
  { slug: 'duviri', name: 'Duviri' },
] as const;

export type WarframeLocationType = (typeof WARFRAME_LOCATION_TYPES)[number]['slug'];
