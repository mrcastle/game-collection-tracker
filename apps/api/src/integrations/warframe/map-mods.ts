import type { AttributeValue, Section } from '@gct/contracts/items';
import { z } from 'zod';

import type { CatalogImport } from '#integrations/import-catalog.ts';

import { classifyLocation } from './classify-location.ts';
import {
  MODS_CATEGORY,
  WARFRAME_GAME,
  WARFRAME_LOCATION_TYPES,
  type WarframeLocationType,
} from './warframe-catalog.ts';

/** The part of a WFCD mod entry the importer uses. Other fields are ignored. */
const wfcdModSchema = z.object({
  uniqueName: z.string(),
  name: z.string(),
  type: z.string().optional(),
  rarity: z.string().optional(),
  polarity: z.string().optional(),
  wikiaUrl: z.url().optional(),
  levelStats: z.array(z.object({ stats: z.array(z.string()) })).optional(),
  introduced: z
    .object({ name: z.string(), parent: z.string().optional(), date: z.string().optional() })
    .optional(),
  drops: z.array(z.object({ location: z.string(), chance: z.number().nullable() })).optional(),
});
type WfcdMod = z.infer<typeof wfcdModSchema>;

/** WFCD lists lower-rank copies of some mods under the same name. Only the full mod is tracked. */
const VARIANT_PATH = /\/(Beginner|Intermediate)\//;
const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/**
 * Groups by major update, for example "Update 45", because minor updates and
 * hotfixes would make too many small sections.
 */
function toSection(introduced: NonNullable<WfcdMod['introduced']>): Section | null {
  // Unreleased items are listed as "TBA" with the date 0000-00-00.
  const releasedOn = introduced.date && ISO_DATE.test(introduced.date) ? introduced.date : null;
  if (introduced.name === 'TBA') return null;
  if (introduced.name === 'Vanilla') return { slug: 'vanilla', name: 'Vanilla', releasedOn };
  const major = Number.parseInt(introduced.parent ?? introduced.name.replace(/^\D+/, ''), 10);
  return { slug: `update-${major}`, name: `Update ${major}`, releasedOn };
}

/**
 * A section takes the earliest date of its items, which is when the major
 * update came out. ISO dates compare correctly as strings.
 */
function isEarlier(date: string | null, than: string | null): boolean {
  return date !== null && (than === null || date < than);
}

function toAttributes(mod: WfcdMod): Record<string, AttributeValue> {
  return {
    ...(mod.type && { type: mod.type }),
    ...(mod.rarity && { rarity: mod.rarity }),
    ...(mod.polarity && { polarity: mod.polarity }),
    maxRankStats: mod.levelStats?.at(-1)?.stats ?? [],
  };
}

/** Maps the WFCD `Mods.json` file to the app's catalog shape. */
export function mapMods(raw: unknown): CatalogImport {
  const mods = z.array(wfcdModSchema).parse(raw);
  const sections = new Map<string, Section>();
  const locations = new Map<string, WarframeLocationType>();
  const items: CatalogImport['items'] = [];

  for (const mod of mods) {
    if (VARIANT_PATH.test(mod.uniqueName)) continue;

    const section = mod.introduced ? toSection(mod.introduced) : null;
    if (section) {
      const existing = sections.get(section.slug);
      if (!existing || isEarlier(section.releasedOn, existing.releasedOn)) {
        sections.set(section.slug, section);
      }
    }

    const sources = new Map<string, number>();
    for (const drop of mod.drops ?? []) {
      // A few drops have no published chance. They are left out until the schema allows it.
      if (drop.chance === null) continue;
      locations.set(drop.location, classifyLocation(drop.location));
      // A location can be listed twice for one mod. Keep the better chance.
      sources.set(drop.location, Math.max(drop.chance, sources.get(drop.location) ?? 0));
    }

    items.push({
      externalId: mod.uniqueName,
      name: mod.name,
      category: MODS_CATEGORY.slug,
      sectionSlug: section?.slug ?? null,
      attributes: toAttributes(mod),
      links: mod.wikiaUrl ? [{ label: 'WARFRAME Wiki', url: mod.wikiaUrl }] : [],
      sources,
    });
  }

  return {
    game: WARFRAME_GAME,
    categories: [MODS_CATEGORY],
    locationTypes: [...WARFRAME_LOCATION_TYPES],
    sections: [...sections.values()],
    locations: [...locations].map(([name, type]) => ({ name, type })),
    items,
  };
}
