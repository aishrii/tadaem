
import {
  GRID_ROWS,
  GRID_COLS,
  TERRAIN_COUNTS,
  SETTLEMENTS,
} from './constants';

import {
  hashSeed,
  createRandom,
  shuffleArray,
} from './seed';

import type {
  DailyBoard,
  TerrainType,
  Tile,
} from './types';

/**
 * Returns the current UTC date.
 * Format: YYYY-MM-DD
 */
export function getUTCDateKey(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * Creates the daily deterministic terrain layout.
 */
export function generateDailyBoard(
  date: Date = new Date()
): DailyBoard {
  const dateKey = getUTCDateKey(date);

  const seed = hashSeed(`TADAEM-${dateKey}`);

  const random = createRandom(seed);

  // Create terrain pool with fixed distribution.
  const terrainPool: TerrainType[] = [];

  Object.entries(TERRAIN_COUNTS).forEach(
    ([terrain, count]) => {
      for (let i = 0; i < count; i++) {
        terrainPool.push(terrain as TerrainType);
      }
    }
  );

  // Shuffle terrain deterministically.
  const shuffledTerrain = shuffleArray(
    terrainPool,
    random
  );

  // Ensure all settlement hubs are placed on land.
  const settlementIndexes = SETTLEMENTS.map(
    (hub) => hub.row * GRID_COLS + hub.col
  );

  settlementIndexes.forEach((hubIndex) => {
    if (shuffledTerrain[hubIndex] === 'WATER') {
      const landIndex = shuffledTerrain.findIndex(
        (terrain, index) =>
          terrain !== 'WATER' &&
          !settlementIndexes.includes(index)
      );

      if (landIndex !== -1) {
        const hubTerrain = shuffledTerrain[hubIndex];
const replacementTerrain = shuffledTerrain[landIndex];

if (
  hubTerrain !== undefined &&
  replacementTerrain !== undefined
) {
  shuffledTerrain[hubIndex] = replacementTerrain;
  shuffledTerrain[landIndex] = hubTerrain;
}
      }
    }
  });

  // Generate the 36 board tiles.
  const tiles: Tile[] = shuffledTerrain.map(
    (terrain, index) => {
      const row = Math.floor(index / GRID_COLS);
      const col = index % GRID_COLS;

      const settlement =
        SETTLEMENTS.find(
          (hub) => hub.row === row && hub.col === col
        ) ?? null;

      return {
  id: `${row}-${col}`,
  row,
  col,
  terrain,
  settlement,
  bridge: false,
};
    }
  );

  return {
    dateKey,
    puzzleNumber: dateKey.replaceAll('-', ''),
    seed,
    rows: GRID_ROWS,
    cols: GRID_COLS,
    tiles,
    settlements: SETTLEMENTS,
  };
}
