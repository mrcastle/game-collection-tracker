import type { WarframeLocationType } from './warframe-catalog.ts';

/**
 * Sorts a WFCD drop location into a source type. The source data puts every
 * kind of source in one string, so the type comes from its shape:
 * - `Duviri/Endless: Tier 1 (Normal)` is a Duviri tier.
 * - `Earth/Coba (Defense), Rotation C` or `Arbitrations, Rotation A` is a mission.
 * - `Steel Meridian, General` is a syndicate or vendor rank.
 * - Anything else, for example `Drowner Alkonost`, is an enemy.
 */
export function classifyLocation(location: string): WarframeLocationType {
  if (location.startsWith('Duviri/')) return 'duviri';
  if (location.includes('/') || /, Rotation [A-Z]$/.test(location)) return 'mission';
  if (location.includes(', ')) return 'syndicate';
  return 'enemy';
}
