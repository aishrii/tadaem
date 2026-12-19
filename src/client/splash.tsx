
import './index.css';

import {
  context,
  requestExpandedMode,
  navigateTo,
} from '@devvit/web/client';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Daily UTC puzzle information
const getDailyPuzzle = () => {
  const now = new Date();

  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');

  return {
    date: `${year}-${month}-${day}`,
    puzzleNumber: `${year}${month}${day}`,
    displayDate: new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(now),
  };
};

export const Splash = () => {
  const puzzle = getDailyPuzzle();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#101914] px-5 py-10 text-white">

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 opacity-20">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full border border-[#a3bd87]" />
        <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full border border-[#a3bd87]" />
        <div className="absolute -right-32 -bottom-24 h-96 w-96 rounded-full border border-[#a3bd87]" />
      </div>

      {/* Main content */}
      <section className="relative z-10 w-full max-w-md">

        {/* Game branding */}
        <div className="mb-10 text-center">

          <div className="mb-5 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[#78966b] bg-[#263c2b] text-4xl shadow-lg">
              🌲
            </div>
          </div>

          <p className="mb-3 text-xs font-bold uppercase tracking-[0.35em] text-[#a7bd91]">
            A Daily Strategy Challenge
          </p>

          <h1 className="text-5xl font-black tracking-tight text-[#f1f0df] sm:text-6xl">
            TADAEM
          </h1>

          <p className="mt-4 text-sm leading-6 text-[#aab7a5]">
            Shape the land. Connect settlements.
            Master the season.
          </p>
        </div>

        {/* Daily puzzle card */}
        <div className="rounded-3xl border border-[#405744] bg-[#1b2920] p-6 shadow-2xl">

          <div className="mb-5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#a7bd91]">
              Today's Challenge
            </span>

            <span className="rounded-full bg-[#314a34] px-3 py-1 text-xs font-bold text-[#d5e4bc]">
              DAILY RUN
            </span>
          </div>

          <h2 className="text-2xl font-bold text-[#f1f0df]">
            Puzzle #{puzzle.puzzleNumber}
          </h2>

          <p className="mt-1 text-sm text-[#aab7a5]">
            {puzzle.displayDate} (UTC)
          </p>

          {/* Season mutator preview */}
          <div className="mt-6 rounded-2xl border border-[#7d8050] bg-[#353c2a] p-4">
            <div className="mb-2 flex items-center gap-2">
              <span>☀️</span>
              <span className="text-xs font-bold uppercase tracking-widest text-[#e5dba2]">
                Season Mutator
              </span>
            </div>

            <p className="text-sm leading-6 text-[#eee9cf]">
              Today's seasonal rule will shape your strategy.
            </p>
          </div>

          {/* Game statistics */}
          <div className="mt-6 grid grid-cols-2 gap-3">

            <div className="rounded-xl bg-[#26372b] p-4">
              <p className="text-xs text-[#aab7a5]">
                Action Tokens
              </p>
              <p className="mt-1 text-2xl font-bold text-white">
                05
              </p>
            </div>

            <div className="rounded-xl bg-[#26372b] p-4">
              <p className="text-xs text-[#aab7a5]">
                Your Streak
              </p>
              <p className="mt-1 text-2xl font-bold text-white">
                —
              </p>
            </div>

          </div>

          {/* Start game */}
          <button
            type="button"
            className="mt-7 flex h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#c3d59b] px-5 text-base font-black text-[#172319] shadow-lg transition-all hover:-translate-y-1 hover:bg-[#d4e4b1] active:translate-y-0"
            onClick={(e) =>
              requestExpandedMode(e.nativeEvent, 'game')
            }
          >
            <span>ENTER THE WILDERNESS</span>
            <span aria-hidden="true">→</span>
          </button>

          <p className="mt-4 text-center text-xs text-[#849487]">
            One puzzle. Five actions. One chance to master the land.
          </p>

        </div>

        {/* Footer */}
<footer className="mt-8 text-center text-xs text-[#829083]">
  <p>Created for the Reddit community</p>

  <p className="mt-2">
    Welcome, {context.username ?? 'Explorer'}
  </p>

  <button
    type="button"
    className="mt-3 cursor-pointer text-[#c3d59b] underline underline-offset-4 transition-colors hover:text-[#d4e4b1]"
    onClick={() =>
      navigateTo('https://developers.reddit.com/docs')
    }
  >
    Docs
  </button>
</footer>

      </section>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
