
import { describe, it, expect } from 'vitest';
import type { TerrainType } from './types';
import { generateDailyBoard } from './generateBoard';

describe('TADAEM daily world generation', () => {
  const testDate = new Date('2026-12-09T12:00:00Z');

  it('generates exactly 36 tiles', () => {
    const board = generateDailyBoard(testDate);

    expect(board.tiles).toHaveLength(36);
  });

  it('generates identical boards for the same date', () => {
    const first = generateDailyBoard(testDate);
    const second = generateDailyBoard(testDate);

    expect(first.tiles).toEqual(second.tiles);
  });

  it('generates different boards for different dates', () => {
    const first = generateDailyBoard(testDate);

    const second = generateDailyBoard(
      new Date('2026-12-10T12:00:00Z')
    );

    expect(first.tiles).not.toEqual(second.tiles);
  });

  it('maintains the expected terrain distribution', () => {
    const board = generateDailyBoard(testDate);

    const counts: Record<TerrainType, number> = {
  WATER: 0,
  ARID: 0,
  FOREST: 0,
  RIDGE: 0,
  LUSH: 0,
  SPROUTING: 0,
};

    board.tiles.forEach((tile) => {
      counts[tile.terrain]++;
    });

    expect(counts).toEqual({
  WATER: 8,
  ARID: 10,
  FOREST: 9,
  RIDGE: 9,
  LUSH: 0,
  SPROUTING: 0,
});
  });

  it('places three settlements on land', () => {
    const board = generateDailyBoard(testDate);

    expect(board.settlements).toHaveLength(3);

    board.settlements.forEach((hub) => {
      const tile = board.tiles.find(
        (item) =>
          item.row === hub.row &&
          item.col === hub.col
      );

      expect(tile).toBeDefined();
      expect(tile?.terrain).not.toBe('WATER');
      expect(tile?.settlement?.id).toBe(hub.id);
    });
  });
});
