
import { describe, it, expect } from 'vitest';
import {
  getDailyMutator,
  SEASON_MUTATORS,
} from './mutators';

describe('TADAEM daily season mutators', () => {
  it('returns a valid season mutator', () => {
    const mutator = getDailyMutator('2026-12-09');

    expect(SEASON_MUTATORS).toContainEqual(mutator);
  });

  it('returns the same mutator for the same date', () => {
    const first = getDailyMutator('2026-12-09');
    const second = getDailyMutator('2026-12-09');

    expect(first).toEqual(second);
  });

  it('returns a valid mutator for different dates', () => {
    const dates = Array.from(
      { length: 30 },
      (_, index) => `2026-12-${String(index + 1).padStart(2, '0')}`
    );

    dates.forEach((date) => {
      expect(SEASON_MUTATORS).toContainEqual(
        getDailyMutator(date)
      );
    });
  });

  it('defines six season mutators', () => {
    expect(SEASON_MUTATORS).toHaveLength(6);
  });
});
