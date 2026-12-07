import { dayKey, daysBetween } from './dates';
import { isMastered, review, type CardState, type Rating } from './srs';
import type { TopicId } from '../data/types';

export interface QuestionStat {
  readonly correct: number;
  readonly wrong: number;
  readonly last: boolean;
}

export interface Progress {
  readonly version: 1;
  readonly cards: Readonly<Record<string, CardState>>;
  readonly questions: Readonly<Record<string, QuestionStat>>;
  readonly challenges: Readonly<Record<string, boolean>>;
  readonly xp: number;
  readonly streak: { readonly count: number; readonly lastDay: string | null };
  readonly today: { readonly day: string | null; readonly count: number };
  readonly dailyGoal: number;
  readonly bestMock: number | null;
}

export const STORAGE_KEY = 'gh200.progress.v1';
export const XP = { card: 1, correct: 5, challenge: 15 } as const;

export function emptyProgress(): Progress {
  return {
    version: 1,
    cards: {},
    questions: {},
    challenges: {},
    xp: 0,
    streak: { count: 0, lastDay: null },
    today: { day: null, count: 0 },
    dailyGoal: 20,
    bestMock: null,
  };
}

// ───────────── validation (never trust stored or imported JSON) ─────────────

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function isNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}
function isDayOrNull(v: unknown): v is string | null {
  return v === null || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v));
}

function pickRecord<T>(v: unknown, guard: (x: unknown) => x is T): Record<string, T> {
  const out: Record<string, T> = {};
  if (!isRecord(v)) return out;
  for (const [k, x] of Object.entries(v)) if (guard(x)) out[k] = x;
  return out;
}

const isCardState = (x: unknown): x is CardState =>
  isRecord(x) && isNum(x['box']) && isNum(x['due']) && isNum(x['reviews']);
const isQuestionStat = (x: unknown): x is QuestionStat =>
  isRecord(x) && isNum(x['correct']) && isNum(x['wrong']) && typeof x['last'] === 'boolean';
const isBool = (x: unknown): x is boolean => typeof x === 'boolean';

/** Parses unknown data into a valid Progress, dropping anything malformed. Returns null if it is not progress data at all. */
export function parseProgress(data: unknown): Progress | null {
  if (!isRecord(data) || data['version'] !== 1) return null;
  const base = emptyProgress();
  const streak = isRecord(data['streak']) ? data['streak'] : {};
  const today = isRecord(data['today']) ? data['today'] : {};
  return {
    version: 1,
    cards: pickRecord(data['cards'], isCardState),
    questions: pickRecord(data['questions'], isQuestionStat),
    challenges: pickRecord(data['challenges'], isBool),
    xp: isNum(data['xp']) ? Math.max(0, data['xp']) : 0,
    streak: {
      count: isNum(streak['count']) ? streak['count'] : 0,
      lastDay: isDayOrNull(streak['lastDay']) ? streak['lastDay'] : null,
    },
    today: {
      day: isDayOrNull(today['day']) ? today['day'] : null,
      count: isNum(today['count']) ? today['count'] : 0,
    },
    dailyGoal: isNum(data['dailyGoal']) && data['dailyGoal'] > 0 ? data['dailyGoal'] : base.dailyGoal,
    bestMock: isNum(data['bestMock']) ? data['bestMock'] : null,
  };
}

export function loadProgress(storage: Storage): Progress {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return emptyProgress();
    return parseProgress(JSON.parse(raw)) ?? emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(storage: Storage, progress: Progress): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage full or unavailable (e.g. private mode). Progress stays in memory.
  }
}

// ───────────── updates (pure) ─────────────

/** Records one study action for streaks and the daily goal. */
export function touch(p: Progress, now: number): Progress {
  const today = dayKey(now);
  let streak = p.streak;
  if (streak.lastDay !== today) {
    const gap = streak.lastDay === null ? Infinity : daysBetween(streak.lastDay, today);
    streak = { count: gap === 1 ? streak.count + 1 : 1, lastDay: today };
  }
  const count = p.today.day === today ? p.today.count + 1 : 1;
  return { ...p, streak, today: { day: today, count } };
}

export function rateCard(p: Progress, cardId: string, rating: Rating, now: number): Progress {
  const next = touch(p, now);
  return {
    ...next,
    cards: { ...next.cards, [cardId]: review(next.cards[cardId], rating, now) },
    xp: next.xp + XP.card,
  };
}

export function answerQuestion(p: Progress, questionId: string, correct: boolean, now: number): Progress {
  const next = touch(p, now);
  const prev = next.questions[questionId] ?? { correct: 0, wrong: 0, last: false };
  return {
    ...next,
    questions: {
      ...next.questions,
      [questionId]: {
        correct: prev.correct + (correct ? 1 : 0),
        wrong: prev.wrong + (correct ? 0 : 1),
        last: correct,
      },
    },
    xp: next.xp + (correct ? XP.correct : 0),
  };
}

export function solveChallenge(p: Progress, challengeId: string, now: number): Progress {
  const next = touch(p, now);
  const first = next.challenges[challengeId] !== true;
  return {
    ...next,
    challenges: { ...next.challenges, [challengeId]: true },
    xp: next.xp + (first ? XP.challenge : 0),
  };
}

export function recordMock(p: Progress, percent: number): Progress {
  return { ...p, bestMock: p.bestMock === null ? percent : Math.max(p.bestMock, percent) };
}

/** Streak to display: it is broken if the last study day was before yesterday. */
export function currentStreak(p: Progress, now: number): number {
  if (p.streak.lastDay === null) return 0;
  return daysBetween(p.streak.lastDay, dayKey(now)) <= 1 ? p.streak.count : 0;
}

export function todayCount(p: Progress, now: number): number {
  return p.today.day === dayKey(now) ? p.today.count : 0;
}

// ───────────── stats ─────────────

export interface TopicStats {
  readonly cardsMastered: number;
  readonly cardsTotal: number;
  readonly questionsCorrect: number;
  readonly questionsTotal: number;
  readonly challengesSolved: number;
  readonly challengesTotal: number;
  /** 0–100 */
  readonly readiness: number;
}

interface Topical {
  readonly id: string;
  readonly topic: TopicId;
}

export function topicStats(
  p: Progress,
  topic: TopicId | null,
  data: { cards: readonly Topical[]; questions: readonly Topical[]; challenges: readonly Topical[] },
): TopicStats {
  const inTopic = (x: Topical): boolean => topic === null || x.topic === topic;
  const cards = data.cards.filter(inTopic);
  const questions = data.questions.filter(inTopic);
  const challenges = data.challenges.filter(inTopic);
  const cardsMastered = cards.filter((c) => isMastered(p.cards[c.id])).length;
  const questionsCorrect = questions.filter((q) => p.questions[q.id]?.last === true).length;
  const challengesSolved = challenges.filter((c) => p.challenges[c.id] === true).length;
  const ratio = (a: number, b: number): number => (b === 0 ? 0 : a / b);
  // Quiz accuracy is the best predictor of exam performance, so it weighs most.
  const readiness =
    0.25 * ratio(cardsMastered, cards.length) +
    0.55 * ratio(questionsCorrect, questions.length) +
    0.2 * ratio(challengesSolved, challenges.length);
  return {
    cardsMastered,
    cardsTotal: cards.length,
    questionsCorrect,
    questionsTotal: questions.length,
    challengesSolved,
    challengesTotal: challenges.length,
    readiness: Math.round(readiness * 100),
  };
}

/** Questions answered wrong the last time they were seen. */
export function weakQuestionIds(p: Progress): string[] {
  return Object.entries(p.questions)
    .filter(([, s]) => !s.last)
    .map(([id]) => id);
}
