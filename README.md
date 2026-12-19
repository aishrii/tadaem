# TADAEM

**Build your world. Master the daily challenge.**

## Overview

TADAEM is a single-player daily strategy game built for Reddit using the Devvit platform.

Players receive a deterministic 6×6 terrain board and five action tokens. They must use those actions strategically to connect settlements, develop farmland, establish outposts, and earn the highest possible score.

Every day introduces a new board and a scoring modifier called the Season Mutator. The challenge is to make the best use of limited actions and the terrain available.

TADAEM is designed for players who enjoy daily puzzles, lightweight strategy games, and score-based challenges.

## How to Play

1. Open TADAEM from its Reddit game post.
2. Select an available action token.
3. Choose a valid tile on the 6×6 board.
4. Preview the action and its scoring impact.
5. Confirm the move to apply it.
6. Repeat until you have used your available actions.
7. Lock In your final result.

You can experiment with different moves, undo previous moves, or reset the board before finalizing your run.

## Game Mechanics

### Bridge

- Place a Bridge on a Water tile.
- A bridge makes that tile traversable.
- Connecting Settlement Hubs can establish a trade route.
- Tiles along the shortest connected route earn trade-route points.

### Irrigate

- Use Irrigate on an Arid Land tile.
- The selected tile becomes Lush Farmland.
- Adjacent Arid Land tiles become Sprouting Fields.
- Both transformations contribute to your score.

### Outpost

- Establish an Outpost on a Forest or Rocky Ridge tile.
- Earn points based on the number of unique terrain types in adjacent tiles.

## Daily Season Mutators

Each daily puzzle has one deterministic Season Mutator. It modifies scoring and encourages players to adapt their strategy.

The available mutators include:

- **Forest Bloom:** Bonus points for Forest Outposts.
- **Drought:** Additional points for irrigation.
- **High Tide:** Additional points for trade-route tiles.
- **Bountiful Harvest:** Additional points for Sprouting Fields.
- **Mountain's Blessing:** Bonus points for Rocky Ridge Outposts.
- **Misty Season:** Additional points for every successful action.

The daily mutator is selected deterministically from the date, so players receive the same mutator for the same daily puzzle.

## Player Controls

- **Select Action:** Choose Bridge, Irrigate, or Outpost.
- **Preview:** Hover over or tap a tile to preview the action and affected tiles.
- **Confirm Move:** Apply the selected action.
- **Undo:** Revert the most recent move.
- **Reset:** Restart the current board.
- **Lock In:** Finalize the current run.

## Technical Overview

TADAEM is built using:

- Reddit Devvit
- React
- TypeScript
- Vite
- Tailwind CSS
- Vitest

The daily board is generated deterministically using a date-based seed. The game logic and scoring calculations are implemented in TypeScript.

## Development and Testing

Install project dependencies:

```bash
npm install
```

Start a Reddit Devvit playtest:

```bash
npm run dev
```

Build the application:

```bash
npm run build
```

Run code quality checks:

```bash
npm run lint
npm run test:types
```

Run unit tests:

```bash
npm run test:unit
```

Upload the development build:

```bash
npm run deploy
```

Submit the app for Reddit review:

```bash
npx devvit publish
```

## Current Scope

TADAEM currently includes daily board generation, terrain-based actions, trade-route scoring, Season Mutators, action previews, undo, reset, and final score locking.

Additional features and improvements may be introduced in future versions.

## Support

For questions, feedback, or issues, please contact the app developer through the Reddit community where TADAEM is being tested.