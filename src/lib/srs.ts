import { DAY_MS } from './dates';

/**
 * A small Leitner-box spaced-repetition scheduler.
 * Box 0 = new / forgotten. Each "know it" moves a card up one box and
 * pushes its next review further into the future.
 */
export const BOX_INTERVAL_DAYS = [0, 1, 2, 4, 8, 16] as const;
export const MAX_BOX = BOX_INTERVAL_DAYS.length - 1;
export const MASTERED_BOX = 3;

export interface CardState {
  readonly box: number;
  /** Epoch milliseconds when the card is next due. */
  readonly due: number;
  readonly reviews: number;
}

export type Rating = 'again' | 'know';

export function review(state: CardState | undefined, rating: Rating, now: number): CardState {
  const box = rating === 'know' ? Math.min((state?.box ?? 0) + 1, MAX_BOX) : 0;
  const days = BOX_INTERVAL_DAYS[box] ?? 0;
  return { box, due: now + days * DAY_MS, reviews: (state?.reviews ?? 0) + 1 };
}

export function isDue(state: CardState | undefined, now: number): boolean {
  return state === undefined || state.due <= now;
}

export function isMastered(state: CardState | undefined): boolean {
  return (state?.box ?? 0) >= MASTERED_BOX;
}

/**
 * Orders cards for a study session: due cards that were seen before (oldest due first),
 * then new cards in their original order. Cards that are not due are left out.
 */
export function buildDeck<T extends { readonly id: string }>(
  cards: readonly T[],
  states: Readonly<Record<string, CardState>>,
  now: number,
): T[] {
  const seenDue: T[] = [];
  const fresh: T[] = [];
  for (const card of cards) {
    const state = states[card.id];
    if (state === undefined) fresh.push(card);
    else if (state.due <= now) seenDue.push(card);
  }
  seenDue.sort((a, b) => (states[a.id]?.due ?? 0) - (states[b.id]?.due ?? 0));
  return [...seenDue, ...fresh];
}
