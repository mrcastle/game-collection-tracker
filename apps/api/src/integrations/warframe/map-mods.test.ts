import { readFile } from 'node:fs/promises';

import { beforeAll, describe, expect, it } from 'vitest';

import type { CatalogImport } from '#integrations/import-catalog.ts';

import { mapMods } from './map-mods.ts';

describe('mapMods', () => {
  let data: CatalogImport;

  beforeAll(async () => {
    const fixture = await readFile(new URL('fixtures/mods.json', import.meta.url), 'utf8');
    data = mapMods(JSON.parse(fixture));
  });

  const item = (name: string) => data.items.find((candidate) => candidate.name === name);

  it('leaves out lower-rank copies of a mod', () => {
    expect(data.items.filter((candidate) => candidate.name === 'Sharpened Edge')).toHaveLength(1);
  });

  it('groups items by major update and keeps the earliest date', () => {
    expect(data.sections).toContainEqual({
      slug: 'update-2',
      name: 'Update 2',
      releasedOn: '2020-01-15',
    });
    expect(item('Sharpened Edge')?.sectionSlug).toBe('update-2');
    expect(item('Starter Plating')?.sectionSlug).toBe('vanilla');
  });

  it('gives unreleased items no section', () => {
    expect(item('Upcoming Mod')?.sectionSlug).toBeNull();
  });

  it('keeps the better chance when a location is listed twice', () => {
    expect(item('Sharpened Edge')?.sources.get('Moon/Crater (Defense), Rotation C')).toBe(2.25);
  });

  it('skips drops that have no chance', () => {
    expect(item('Steady Aim')?.sources.has('Duviri/Endless: Tier 1 (Normal)')).toBe(false);
  });

  it('keeps the stats of the highest rank', () => {
    expect(item('Sharpened Edge')?.attributes.maxRankStats).toEqual(['+20% Damage']);
  });

  it('gives every attribute and location type a definition', () => {
    const keys = new Set(
      data.categories.flatMap((category) => category.attributes.map((a) => a.key)),
    );
    const types = new Set(data.locationTypes.map((type) => type.slug));
    for (const candidate of data.items) {
      for (const key of Object.keys(candidate.attributes)) expect(keys).toContain(key);
    }
    for (const location of data.locations) expect(types).toContain(location.type);
  });
});
