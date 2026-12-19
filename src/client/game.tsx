
import './index.css';

import { findShortestTradeRoute } from '../game/bridge';
import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { getDailyMutator } from '../game/mutators';
import { generateDailyBoard } from '../game/generateBoard';
import { TERRAIN_CONFIG } from '../game/constants';
import type { TerrainType, Tile } from '../game/types';

type ActionType = 'BRIDGE' | 'IRRIGATE' | 'OUTPOST';

interface ActionToken {
  id: number;
  type: ActionType;
}

interface GameState {
  tiles: Tile[];
  remainingTokens: ActionToken[];
  score: number;
  moves: number;
  locked: boolean;
}

interface MoveResult {
  tiles: Tile[];
  scoreDelta: number;
  description: string;
  affectedTileIds: string[];
}

const INITIAL_TOKENS: ActionToken[] = [
  { id: 1, type: 'BRIDGE' },
  { id: 2, type: 'IRRIGATE' },
  { id: 3, type: 'OUTPOST' },
  { id: 4, type: 'IRRIGATE' },
  { id: 5, type: 'OUTPOST' },
];

const ACTION_INFO: Record<
  ActionType,
  { label: string; symbol: string; description: string }
> = {
  BRIDGE: {
    label: 'Bridge',
    symbol: '🌉',
    description: 'Connect land across water',
  },
  IRRIGATE: {
    label: 'Irrigate',
    symbol: '💧',
    description: 'Transform arid land into farmland',
  },
  OUTPOST: {
    label: 'Outpost',
    symbol: '🏕️',
    description: 'Establish a strategic outpost',
  },
};

const getInitialState = (): GameState => {
  const board = generateDailyBoard();

  return {
    tiles: board.tiles,
    remainingTokens: INITIAL_TOKENS,
    score: 0,
    moves: 0,
    locked: false,
  };
};

const getAdjacentIndexes = (index: number): number[] => {
  const row = Math.floor(index / 6);
  const col = index % 6;

  const neighbors: number[] = [];

  if (row > 0) neighbors.push(index - 6);
  if (row < 5) neighbors.push(index + 6);
  if (col > 0) neighbors.push(index - 1);
  if (col < 5) neighbors.push(index + 1);

  return neighbors;
};

const getTerrainLabel = (terrain: TerrainType) =>
  TERRAIN_CONFIG[terrain].label;


const calculateMove = (
  tiles: Tile[],
  token: ActionToken,
  tileIndex: number,
  mutator: ReturnType<typeof getDailyMutator>
): MoveResult | null => {
  const nextTiles = tiles.map((tile) => ({ ...tile }));
  const selectedTile = nextTiles[tileIndex];

  if (!selectedTile || selectedTile.settlement) return null;

  const adjacentIndexes = getAdjacentIndexes(tileIndex);
  let scoreDelta = 0;
  let description = '';
  let affectedTileIds = [selectedTile.id];

  // BRIDGE
  if (token.type === 'BRIDGE') {
    if (selectedTile.terrain !== 'WATER' || selectedTile.bridge) {
      return null;
    }

    // Keep the original water terrain.
    selectedTile.bridge = true;

    const route = findShortestTradeRoute(nextTiles);

    if (route && route.includes(selectedTile.id)) {
  const pointsPerTile =
  2 + mutator.effects.bridgeRouteBonus;

scoreDelta = route.length * pointsPerTile;
  affectedTileIds = route;

description =
  `Trade route established: ${route.length} tiles × ${pointsPerTile} = +${scoreDelta} points`;
} else if (route) {
  description =
    'Bridge constructed, but it is not part of the shortest trade route. +0 points.';
} else {
  description =
    'Bridge constructed. No connected Settlement Hub route yet.';
}
  }

    // IRRIGATE
  if (token.type === 'IRRIGATE') {
    if (selectedTile.terrain !== 'ARID') return null;

    // Convert selected Arid Land into Lush Farmland.
    selectedTile.terrain = 'LUSH';

    // Base score for creating Lush Farmland.
    scoreDelta = 2 + mutator.effects.irrigationBonus;

    // Convert directly adjacent Arid tiles into Sprouting Fields.
    adjacentIndexes.forEach((index) => {
      const adjacentTile = nextTiles[index];

      if (adjacentTile?.terrain === 'ARID') {
        adjacentTile.terrain = 'SPROUTING';
        scoreDelta += 1 + mutator.effects.sproutingBonus;
        affectedTileIds.push(adjacentTile.id);
      }
    });

    description =
      `Lush Farmland created. ${affectedTileIds.length - 1} adjacent fields sprouted. +${scoreDelta} points`;
  }

  
  // OUTPOST
  if (token.type === 'OUTPOST') {
    if (
      selectedTile.terrain !== 'FOREST' &&
      selectedTile.terrain !== 'RIDGE'
    ) {
      return null;
    }

    // Collect the unique terrain types around this tile.
    const adjacentTerrains = new Set<TerrainType>();

    // Include neighboring tiles in the visual preview.
    affectedTileIds = [selectedTile.id];

    adjacentIndexes.forEach((index) => {
      const adjacentTile = nextTiles[index];

      if (adjacentTile) {
        adjacentTerrains.add(adjacentTile.terrain);
        affectedTileIds.push(adjacentTile.id);
      }
    });

    // Check whether another Outpost is directly adjacent.
    const adjacentOutpost = adjacentIndexes.some((index) => {
      const adjacentTile = nextTiles[index];

      return adjacentTile?.id.startsWith('outpost-') ?? false;
    });

    // +2 for every unique adjacent terrain type.
    const terrainScore = adjacentTerrains.size * 2;

    // -3 overcrowding penalty for an adjacent Outpost.
    const overcrowdingPenalty = adjacentOutpost ? 3 : 0;

    const terrainMutatorBonus =
  selectedTile.terrain === 'FOREST'
    ? mutator.effects.forestOutpostBonus
    : mutator.effects.ridgeOutpostBonus;

scoreDelta =
  terrainScore +
  terrainMutatorBonus -
  overcrowdingPenalty;

    // Mark this tile as an Outpost.
    selectedTile.id = `outpost-${selectedTile.id}`;

    const terrainNames = Array.from(adjacentTerrains)
      .map(getTerrainLabel)
      .join(', ');

    description =
      `Outpost established: ${adjacentTerrains.size} unique terrain types × 2 = +${terrainScore}` +
      (adjacentOutpost
        ? ' | Overcrowding penalty: -3'
        : '') +
      ` | Final score: ${scoreDelta >= 0 ? '+' : ''}${scoreDelta}` +
      ` | Nearby terrain: ${terrainNames || 'None'}`;
  }

// Universal bonus for every successful action.
if (mutator.effects.actionBonus > 0) {
  scoreDelta += mutator.effects.actionBonus;

  description +=
    ` | Season bonus: +${mutator.effects.actionBonus}`;
}

  return {
    tiles: nextTiles,
    scoreDelta,
    description,
    affectedTileIds,
  };
};


const getMedal = (score: number) => {
  if (score >= 30) return { name: 'Gold', symbol: '🥇' };
  if (score >= 18) return { name: 'Silver', symbol: '🥈' };
  if (score >= 8) return { name: 'Bronze', symbol: '🥉' };

  return { name: 'Unranked', symbol: '🌱' };
};

export const App = () => {
  const initialState = useMemo(() => getInitialState(), []);

  const [game, setGame] = useState<GameState>(initialState);
  const [history, setHistory] = useState<GameState[]>([]);
  const [selectedToken, setSelectedToken] = useState<number | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [message, setMessage] = useState(
    'Select an action token to begin building your world.'
  );

  const board = generateDailyBoard();
  const dailyMutator = useMemo(
  () => getDailyMutator(board.dateKey),
  [board.dateKey]
);
  const selectedAction = game.remainingTokens.find(
    (token) => token.id === selectedToken
  );

  const preview = useMemo(() => {
    if (selectedAction === undefined || previewIndex === null) return null;

    return calculateMove(
  game.tiles,
  selectedAction,
  previewIndex,
  dailyMutator
);
  }, [game.tiles, selectedAction, previewIndex, dailyMutator]);

  const performMove = (index: number) => {
    if (game.locked || selectedAction === undefined) return;

    const result = calculateMove(
  game.tiles,
  selectedAction,
  index,
  dailyMutator
);

    if (!result) {
      setMessage('That action cannot be used on this terrain. Try another tile.');
      return;
    }

    setHistory((previous) => [...previous, game]);

    setGame((previous) => ({
      ...previous,
      tiles: result.tiles,
      score: previous.score + result.scoreDelta,
      moves: previous.moves + 1,
      remainingTokens: previous.remainingTokens.filter(
        (token) => token.id !== selectedAction.id
      ),
    }));

    setSelectedToken(null);
    setPreviewIndex(null);
    setMessage(result.description);
  };

  const undoMove = () => {
    if (history.length === 0 || game.locked) return;

    const previous = history[history.length - 1];

if (!previous) return;

setGame(previous);
    setHistory((items) => items.slice(0, -1));
    setSelectedToken(null);
    setPreviewIndex(null);
    setMessage('Last action undone.');
  };

  const resetGame = () => {
    setGame(getInitialState());
    setHistory([]);
    setSelectedToken(null);
    setPreviewIndex(null);
    setMessage('Your world has been reset. Start a new run!');
  };

  const lockGame = () => {
    if (game.moves === 0) {
      setMessage('Complete at least one action before locking your world.');
      return;
    }

    setGame((previous) => ({ ...previous, locked: true }));
    setSelectedToken(null);
    setPreviewIndex(null);
  };

  const medal = getMedal(game.score);

  const getTileSymbol = (tile: Tile) => {
  if (tile.settlement) return '🏠';
  if (tile.bridge) return '🌉';
  if (tile.id.startsWith('outpost-')) return '🏕️';

  return TERRAIN_CONFIG[tile.terrain].symbol;
};

const getTileName = (tile: Tile) => {
  if (tile.settlement) return tile.settlement.name;
  if (tile.bridge) return 'Bridge over Water';
  if (tile.id.startsWith('outpost-')) return 'Outpost';

  return getTerrainLabel(tile.terrain);
};

  return (
    <main className="min-h-screen bg-[#101914] px-4 py-5 text-[#f1f0df]">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">

        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#a7bd91]">
              Daily strategy challenge
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight">
              TADAEM
            </h1>
          </div>

          <div className="rounded-xl border border-[#405744] bg-[#1b2920] px-4 py-2 text-right">
            <p className="text-xs text-[#a7bd91]">DAILY PUZZLE</p>
            <p className="font-bold">{board.puzzleNumber}</p>
          </div>
        </header>

        <section className="rounded-2xl border border-[#665f3d] bg-[#353c2a] p-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[#e5dba2]">
            ☀️ Season Mutator
          </p>
          <div className="mt-2">
  <p className="text-lg font-bold text-[#fff4cf]">
    {dailyMutator.symbol} {dailyMutator.name}
  </p>

  <p className="mt-1 text-sm text-[#eee9cf]">
    {dailyMutator.description}
  </p>
</div>
        </section>

        <section className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-[#405744] bg-[#1b2920] p-3">
            <p className="text-xs text-[#a7bd91]">SCORE</p>
            <p className="mt-1 text-2xl font-black">{game.score}</p>
          </div>

          <div className="rounded-xl border border-[#405744] bg-[#1b2920] p-3">
            <p className="text-xs text-[#a7bd91]">ACTIONS LEFT</p>
            <p className="mt-1 text-2xl font-black">
              {game.remainingTokens.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#405744] bg-[#1b2920] p-3">
            <p className="text-xs text-[#a7bd91]">MOVES</p>
            <p className="mt-1 text-2xl font-black">{game.moves}/5</p>
          </div>
        </section>

        <section className="rounded-2xl border border-[#405744] bg-[#1b2920] p-3 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold">Your World</h2>
              <p className="text-xs text-[#aab7a5]">
                Select a tile to preview your action
              </p>
            </div>
            <span className="text-xs text-[#a7bd91]">6 × 6 GRID</span>
          </div>

          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {game.tiles.map((tile, index) => {
              const config = TERRAIN_CONFIG[tile.terrain];
              const isPreview = previewIndex === index;
const isSettlement = tile.settlement !== null;
const validPreview = preview !== null;

const isAffected =
  preview?.affectedTileIds.includes(tile.id) ?? false;

              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={game.locked || isSettlement}
                  onMouseEnter={() => setPreviewIndex(index)}
                  onMouseLeave={() => setPreviewIndex(null)}
                  onFocus={() => setPreviewIndex(index)}
                  onBlur={() => setPreviewIndex(null)}
                  onClick={() => performMove(index)}
                  aria-label={`${getTileName(tile)}, row ${tile.row + 1}, column ${tile.col + 1}`}
                  className={`relative flex aspect-square min-w-0 flex-col items-center justify-center rounded-lg border text-center transition-all duration-200 ${
                    isPreview && validPreview
    ? 'scale-105 border-[#e8e3a8] ring-2 ring-[#e8e3a8]'
    : isAffected
      ? 'border-[#c3d59b] ring-2 ring-[#c3d59b]'
      : 'border-white/10'
                  } ${
                    isSettlement
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer hover:brightness-125'
                  }`}
                  style={{
                    backgroundColor: config.color,
                    color: config.textColor,
                  }}
                >
                  <span className="text-lg leading-none sm:text-2xl">
                    {getTileSymbol(tile)}
                  </span>
                  <span className="mt-1 hidden text-[9px] font-semibold sm:block">
                    {isSettlement
                      ? tile.settlement?.name
                      : getTileName(tile)}
                  </span>
                  {isPreview && validPreview && (
                    <span className="absolute -top-2 -right-1 rounded-full bg-[#c3d59b] px-1.5 py-0.5 text-[10px] font-black text-[#172319]">
                      {preview.scoreDelta >= 0 ? '+' : ''}
                      {preview.scoreDelta}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#b7c3b1]">
            {Object.entries(TERRAIN_CONFIG).map(([key, terrain]) => (
              <div key={key} className="flex items-center gap-1.5">
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: terrain.color }}
                />
                {terrain.label}
              </div>
            ))}
            <div>🏠 Settlement</div>
            <div>🏕️ Outpost</div>
            <div>🌉 Bridge</div>
            <div>🌾 Lush Farmland</div>
            <div>🌱 Sprouting Fields</div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#405744] bg-[#1b2920] p-4">
          <div className="mb-3">
            <h2 className="font-bold">Action Tokens</h2>
            <p className="text-xs text-[#aab7a5]">
              Select a token, then choose a valid tile.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['BRIDGE', 'IRRIGATE', 'OUTPOST'] as ActionType[]).map(
              (type) => {
                const info = ACTION_INFO[type];
                const tokens = game.remainingTokens.filter(
                  (token) => token.type === type
                );
                const active = tokens.some(
                  (token) => token.id === selectedToken
                );

                return (
                  <button
                    key={type}
                    type="button"
                    disabled={tokens.length === 0 || game.locked}
                    onClick={() => {
                      setSelectedToken(tokens[0]?.id ?? null);
                      setPreviewIndex(null);
                      setMessage(info.description);
                    }}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-[#c3d59b] bg-[#344a34]'
                        : 'border-[#405744] bg-[#26372b] hover:bg-[#314a34]'
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    <span className="text-xl">{info.symbol}</span>
                    <p className="mt-1 text-sm font-bold">{info.label}</p>
                    <p className="mt-1 text-xs text-[#aab7a5]">
                      × {tokens.length}
                    </p>
                  </button>
                );
              }
            )}
          </div>

          {selectedAction && (
            <p className="mt-3 rounded-lg bg-[#26372b] p-3 text-sm text-[#d5e4bc]">
              Selected: {ACTION_INFO[selectedAction.type].label}. Choose a
              suitable tile on the board.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-[#405744] bg-[#1b2920] p-4">
          <p className="text-sm text-[#d5e4bc]" aria-live="polite">
            {message}
          </p>

          {preview && previewIndex !== null && (
            <div className="mt-3 rounded-lg bg-[#26372b] p-3">
              <p className="text-sm font-bold">
                Preview: {preview.scoreDelta >= 0 ? '+' : ''}
                {preview.scoreDelta} points
              </p>
              <p className="mt-1 text-xs text-[#aab7a5]">
                {preview.description}
              </p>
              <button
                type="button"
                onClick={() => performMove(previewIndex)}
                className="mt-3 w-full rounded-lg bg-[#c3d59b] px-4 py-2 font-bold text-[#172319]"
              >
                Confirm Action
              </button>
            </div>
          )}
        </section>

        <section className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={undoMove}
            disabled={history.length === 0 || game.locked}
            className="rounded-xl border border-[#52634b] bg-[#26372b] px-3 py-3 text-sm font-bold hover:bg-[#314a34] disabled:opacity-40"
          >
            ↶ Undo
          </button>

          <button
            type="button"
            onClick={resetGame}
            disabled={game.locked}
            className="rounded-xl border border-[#52634b] bg-[#26372b] px-3 py-3 text-sm font-bold hover:bg-[#314a34] disabled:opacity-40"
          >
            ↻ Reset
          </button>

          <button
            type="button"
            onClick={lockGame}
            disabled={game.locked || game.moves === 0}
            className="rounded-xl bg-[#c3d59b] px-3 py-3 text-sm font-black text-[#172319] hover:bg-[#d4e4b1] disabled:opacity-40"
          >
            Lock In
          </button>
        </section>

        {game.locked && (
          <section className="rounded-2xl border border-[#7d8050] bg-[#353c2a] p-6 text-center">
            <p className="text-4xl">{medal.symbol}</p>
            <h2 className="mt-2 text-2xl font-black">World Locked!</h2>
            <p className="mt-2 text-[#eee9cf]">
              Final score: {game.score}
            </p>
            <p className="mt-1 text-sm text-[#d5e4bc]">
              Medal: {medal.name}
            </p>
            <p className="mt-4 text-xs text-[#c5c6a9]">
              You used {game.moves} of your five available actions.
            </p>
            <button
              type="button"
              onClick={resetGame}
              className="mt-5 rounded-xl bg-[#c3d59b] px-5 py-3 font-bold text-[#172319]"
            >
              Play Again
            </button>
          </section>
        )}

        <footer className="pb-4 text-center text-xs text-[#829083]">
          TADAEM · Shape the land. Connect settlements. Master the season.
        </footer>
      </div>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
