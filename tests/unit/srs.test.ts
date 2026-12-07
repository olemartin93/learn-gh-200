import { describe, expect, it } from 'vitest';
import { DAY_MS } from '../../src/lib/dates';
import { BOX_INTERVAL_DAYS, buildDeck, isDue, isMastered, MAX_BOX, review } from '../../src/lib/srs';

const NOW = Date.UTC(2026, 11, 7, 12);

describe('review', () => {
  it('moves a new card to box 1, due tomorrow, when known', () => {
    expect(review(undefined, 'know', NOW)).toEqual({ box: 1, due: NOW + DAY_MS, reviews: 1 });
  });

  it('sends a card back to box 0 (due now) when rated again', () => {
    expect(review({ box: 4, due: NOW, reviews: 7 }, 'again', NOW)).toEqual({ box: 0, due: NOW, reviews: 8 });
  });

  it('never goes above the top box', () => {
    const s = review({ box: MAX_BOX, due: NOW, reviews: 3 }, 'know', NOW);
    expect(s.box).toBe(MAX_BOX);
    expect(s.due).toBe(NOW + (BOX_INTERVAL_DAYS[MAX_BOX] ?? 0) * DAY_MS);
  });

  it('spaces reviews further apart as a card climbs', () => {
    let state = review(undefined, 'know', NOW);
    let lastGap = 0;
    for (let i = 0; i < 4; i++) {
      const next = review(state, 'know', NOW);
      expect(next.due - NOW).toBeGreaterThan(lastGap);
      lastGap = next.due - NOW;
      state = next;
    }
  });
});

describe('isDue / isMastered', () => {
  it('treats unseen cards as due and not mastered', () => {
    expect(isDue(undefined, NOW)).toBe(true);
    expect(isMastered(undefined)).toBe(false);
  });

  it('respects the due date', () => {
    expect(isDue({ box: 1, due: NOW + 1, reviews: 1 }, NOW)).toBe(false);
    expect(isDue({ box: 1, due: NOW, reviews: 1 }, NOW)).toBe(true);
  });

  it('counts box 3+ as mastered', () => {
    expect(isMastered({ box: 3, due: 0, reviews: 3 })).toBe(true);
    expect(isMastered({ box: 2, due: 0, reviews: 2 })).toBe(false);
  });
});

describe('buildDeck', () => {
  const cards = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];

  it('puts overdue reviews first (oldest first), then new cards, and skips cards not due', () => {
    const deck = buildDeck(
      cards,
      {
        a: { box: 2, due: NOW + DAY_MS, reviews: 2 }, // not due
        b: { box: 1, due: NOW - 10, reviews: 1 },
        d: { box: 1, due: NOW - 1000, reviews: 1 },
      },
      NOW,
    );
    expect(deck.map((c) => c.id)).toEqual(['d', 'b', 'c']);
  });
});
