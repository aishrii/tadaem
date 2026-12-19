
import type { TerrainType, SettlementHub } from './types';

export const GRID_ROWS = 6;
export const GRID_COLS = 6;
export const TOTAL_TILES = GRID_ROWS * GRID_COLS;

export const TERRAIN_CONFIG: Record<
  TerrainType,
  {
    label: string;
    symbol: string;
    color: string;
    textColor: string;
  }
> = {
  WATER: {
    label: 'Water',
    symbol: '≈',
    color: '#234F72',
    textColor: '#E4F3FF',
  },
  ARID: {
    label: 'Arid Land',
    symbol: '☀',
    color: '#A77B42',
    textColor: '#FFF1D6',
  },
  FOREST: {
    label: 'Forest',
    symbol: '♣',
    color: '#356044',
    textColor: '#E2F3D9',
  },
  RIDGE: {
    label: 'Rocky Ridge',
    symbol: '▲',
    color: '#686B70',
    textColor: '#F2F2F2',
  },
    LUSH: {
    label: 'Lush Farmland',
    symbol: '🌾',
    color: '#6F9850',
    textColor: '#F1FFE7',
  },
  SPROUTING: {
    label: 'Sprouting Fields',
    symbol: '🌱',
    color: '#91A95B',
    textColor: '#F5FFE8',
  },
};

// Terrain distribution: exactly 36 tiles.
export const TERRAIN_COUNTS: Record<TerrainType, number> = {
  WATER: 8,
  ARID: 10,
  FOREST: 9,
  RIDGE: 9,
  LUSH: 0,
  SPROUTING: 0,
};

// Three fixed settlement locations.
// Coordinates are zero-indexed.
export const SETTLEMENTS: SettlementHub[] = [
  {
    id: 1,
    name: 'Northwatch',
    row: 0,
    col: 0,
  },
  {
    id: 2,
    name: 'Midpoint',
    row: 2,
    col: 3,
  },
  {
    id: 3,
    name: 'Southreach',
    row: 5,
    col: 5,
  },
];
