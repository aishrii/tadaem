
import { createRandom, hashSeed } from './seed';

export interface SeasonMutator {
  id: string;
  name: string;
  symbol: string;
  description: string;
  effects: {
    forestOutpostBonus: number;
    irrigationBonus: number;
    bridgeRouteBonus: number;
    sproutingBonus: number;
    ridgeOutpostBonus: number;
    actionBonus: number;
  };
}

export const SEASON_MUTATORS: SeasonMutator[] = [
  {
    id: 'FOREST_BLOOM',
    name: 'Forest Bloom',
    symbol: '🌳',
    description: 'Outposts placed on Forest tiles earn +2 additional points.',
    effects: {
      forestOutpostBonus: 2,
      irrigationBonus: 0,
      bridgeRouteBonus: 0,
      sproutingBonus: 0,
      ridgeOutpostBonus: 0,
      actionBonus: 0,
    },
  },
  {
    id: 'DROUGHT',
    name: 'Drought',
    symbol: '☀️',
    description: 'Irrigation earns +1 additional point on the selected tile.',
    effects: {
      forestOutpostBonus: 0,
      irrigationBonus: 1,
      bridgeRouteBonus: 0,
      sproutingBonus: 0,
      ridgeOutpostBonus: 0,
      actionBonus: 0,
    },
  },
  {
    id: 'HIGH_TIDE',
    name: 'High Tide',
    symbol: '🌊',
    description: 'Every tile on a completed trade route earns +1 additional point.',
    effects: {
      forestOutpostBonus: 0,
      irrigationBonus: 0,
      bridgeRouteBonus: 1,
      sproutingBonus: 0,
      ridgeOutpostBonus: 0,
      actionBonus: 0,
    },
  },
  {
    id: 'BOUNTIFUL_HARVEST',
    name: 'Bountiful Harvest',
    symbol: '🌾',
    description: 'Every Sprouting Field created earns +1 additional point.',
    effects: {
      forestOutpostBonus: 0,
      irrigationBonus: 0,
      bridgeRouteBonus: 0,
      sproutingBonus: 1,
      ridgeOutpostBonus: 0,
      actionBonus: 0,
    },
  },
  {
    id: 'MOUNTAINS_BLESSING',
    name: "Mountain's Blessing",
    symbol: '⛰️',
    description: 'Outposts placed on Rocky Ridge tiles earn +2 additional points.',
    effects: {
      forestOutpostBonus: 0,
      irrigationBonus: 0,
      bridgeRouteBonus: 0,
      sproutingBonus: 0,
      ridgeOutpostBonus: 2,
      actionBonus: 0,
    },
  },
  {
    id: 'MISTY_SEASON',
    name: 'Misty Season',
    symbol: '🌫️',
    description: 'Every successful action earns +1 additional point.',
    effects: {
      forestOutpostBonus: 0,
      irrigationBonus: 0,
      bridgeRouteBonus: 0,
      sproutingBonus: 0,
      ridgeOutpostBonus: 0,
      actionBonus: 1,
    },
  },
];

/**
 * Selects a deterministic, pseudo-random mutator for a UTC date.
 * Every player receives the same mutator for the same date.
 */
export function getDailyMutator(dateKey: string): SeasonMutator {
  const seed = hashSeed(`TADAEM-SEASON-${dateKey}`);
  const random = createRandom(seed);

  const index = Math.floor(random() * SEASON_MUTATORS.length);

  return SEASON_MUTATORS[index]!;
}
