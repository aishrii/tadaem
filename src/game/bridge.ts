
import type { Tile } from './types';

const getPositionKey = (row: number, col: number): string =>
  `${row},${col}`;

const isTraversable = (tile: Tile): boolean =>
  tile.terrain !== 'WATER' || tile.bridge;

/**
 * Finds the shortest connected route between any pair
 * of Settlement Hubs.
 *
 * The returned array contains tile IDs, including
 * both Settlement Hubs and any bridge tiles.
 *
 * Returns null when no connected pair exists.
 */
export function findShortestTradeRoute(
  tiles: Tile[]
): string[] | null {
  const settlements = tiles
    .filter((tile) => tile.settlement !== null)
    .sort(
      (a, b) =>
        (a.settlement?.id ?? 0) -
        (b.settlement?.id ?? 0)
    );

  if (settlements.length < 2) {
    return null;
  }

  const tileMap = new Map<string, Tile>();

  tiles.forEach((tile) => {
    tileMap.set(
      getPositionKey(tile.row, tile.col),
      tile
    );
  });

  const findRoute = (
    start: Tile,
    destination: Tile
  ): string[] | null => {
    if (
      !isTraversable(start) ||
      !isTraversable(destination)
    ) {
      return null;
    }

    const queue: Tile[] = [start];
    const visited = new Set<string>([start.id]);

    const parents = new Map<string, string | null>();
    parents.set(start.id, null);

    let queueIndex = 0;

    while (queueIndex < queue.length) {
      const current = queue[queueIndex];

      queueIndex++;

      if (!current) continue;

      if (current.id === destination.id) {
        const path: string[] = [];
        let currentId: string | null = destination.id;

        while (currentId !== null) {
          path.push(currentId);
          currentId = parents.get(currentId) ?? null;
        }

        return path.reverse();
      }

      const neighbors = [
        [current.row - 1, current.col],
        [current.row, current.col + 1],
        [current.row + 1, current.col],
        [current.row, current.col - 1],
      ];

      neighbors.forEach(([row, col]) => {
        if (row === undefined || col === undefined) {
          return;
        }

        const neighbor = tileMap.get(
          getPositionKey(row, col)
        );

        if (
          !neighbor ||
          visited.has(neighbor.id) ||
          !isTraversable(neighbor)
        ) {
          return;
        }

        visited.add(neighbor.id);
        parents.set(neighbor.id, current.id);
        queue.push(neighbor);
      });
    }

    return null;
  };

  let shortestRoute: string[] | null = null;

  for (let i = 0; i < settlements.length; i++) {
    for (let j = i + 1; j < settlements.length; j++) {
      const start = settlements[i];
      const destination = settlements[j];

      if (!start || !destination) continue;

      const route = findRoute(start, destination);

      if (
        route !== null &&
        (
          shortestRoute === null ||
          route.length < shortestRoute.length
        )
      ) {
        shortestRoute = route;
      }
    }
  }

  return shortestRoute;
}
