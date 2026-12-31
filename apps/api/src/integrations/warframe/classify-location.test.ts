import { describe, expect, it } from 'vitest';

import { classifyLocation } from './classify-location.ts';

describe('classifyLocation', () => {
  it.each([
    ['Duviri/Endless: Tier 4 (Normal)', 'duviri'],
    ['Earth/Coba (Defense), Rotation C', 'mission'],
    ['Earth/Mantle (Capture)', 'mission'],
    ['Arbitrations, Rotation A', 'mission'],
    ['Steel Meridian, General', 'syndicate'],
    ['Ostron (Hok), Trusted', 'syndicate'],
    ['Drowner Alkonost', 'enemy'],
    ['Kuva Lich Agor Rok (Level 80 - 100)', 'enemy'],
  ])('classifies %s as %s', (location, type) => {
    expect(classifyLocation(location)).toBe(type);
  });
});
