
import { describe, it, expect } from 'vitest';
import { findShortestTradeRoute } from './bridge';
import type { Tile } from './types';

const createTile = (
  row: number,
  col: number,
  terrain: Tile['terrain'],
  settlement: Tile['settlement'] = null,
  bridge = false
): Tile => ({
  id: `${row}-${col}`,
  row,
  col,
  terrain,
  settlement,
  bridge,
});

describe('TADAEM Bridge route engine', () => {
  it('returns null when water blocks all settlement routes', () => {
    const tiles: Tile[] = [
      createTile(0, 0, 'FOREST', {
        id: 1,
        name: 'Northwatch',
        row: 0,
        col: 0,
      }),
      createTile(0, 1, 'WATER'),
      createTile(0, 2, 'RIDGE', {
        id: 2,
        name: 'Southreach',
        row: 0,
        col: 2,
      }),
    ];

    expect(findShortestTradeRoute(tiles)).toBeNull();
  });

  it('finds a route when a bridge connects two settlements', () => {
    const tiles: Tile[] = [
      createTile(0, 0, 'FOREST', {
        id: 1,
        name: 'Northwatch',
        row: 0,
        col: 0,
      }),
      createTile(0, 1, 'WATER', null, true),
      createTile(0, 2, 'RIDGE', {
        id: 2,
        name: 'Southreach',
        row: 0,
        col: 2,
      }),
    ];

    expect(findShortestTradeRoute(tiles)).toEqual([
      '0-0',
      '0-1',
      '0-2',
    ]);
  });

  it('includes both settlements in the route', () => {
    const tiles: Tile[] = [
      createTile(0, 0, 'FOREST', {
        id: 1,
        name: 'Northwatch',
        row: 0,
        col: 0,
      }),
      createTile(0, 1, 'ARID'),
      createTile(0, 2, 'RIDGE', {
        id: 2,
        name: 'Southreach',
        row: 0,
        col: 2,
      }),
    ];

    const route = findShortestTradeRoute(tiles);

    expect(route).not.toBeNull();
    expect(route).toHaveLength(3);
    expect(route?.[0]).toBe('0-0');
    expect(route?.[2]).toBe('0-2');
  });
});
