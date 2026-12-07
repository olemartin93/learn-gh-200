import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../src/lib/content';
import { DAY_MS } from '../../src/lib/dates';
import {
  answerQuestion,
  currentStreak,
  emptyProgress,
  loadProgress,
  parseProgress,
  rateCard,
  recordMock,
  saveProgress,
  solveChallenge,
  STORAGE_KEY,
  todayCount,
  topicStats,
  touch,
  weakQuestionIds,
  XP,
} from '../../src/lib/progress';

// Midday local time avoids DST edge cases.
const DAY1 = new Date(2026, 11, 7, 12).getTime();
const DAY2 = DAY1 + DAY_MS;
const DAY4 = DAY1 + 3 * DAY_MS;

describe('streaks and daily goal', () => {
  it('starts a streak on the first activity', () => {
    const p = touch(emptyProgress(), DAY1);
    expect(currentStreak(p, DAY1)).toBe(1);
    expect(todayCount(p, DAY1)).toBe(1);
  });

  it('counts several activities on one day once for the streak', () => {
    const p = touch(touch(touch(emptyProgress(), DAY1), DAY1), DAY1);
    expect(p.streak.count).toBe(1);
    expect(todayCount(p, DAY1)).toBe(3);
  });

  it('grows the streak on consecutive days and resets the daily count', () => {
    const p = touch(touch(emptyProgress(), DAY1), DAY2);
    expect(currentStreak(p, DAY2)).toBe(2);
    expect(todayCount(p, DAY2)).toBe(1);
  });

  it('shows a broken streak as 0 and restarts it after a gap', () => {
    const p = touch(emptyProgress(), DAY1);
    expect(currentStreak(p, DAY4)).toBe(0);
    expect(touch(p, DAY4).streak.count).toBe(1);
  });
});

describe('recording study', () => {
  it('rates cards and awards XP', () => {
    const p = rateCard(emptyProgress(), 'wf-matrix', 'know', DAY1);
    expect(p.cards['wf-matrix']?.box).toBe(1);
    expect(p.xp).toBe(XP.card);
  });

  it('tracks right and wrong answers', () => {
    let p = answerQuestion(emptyProgress(), 'q1', false, DAY1);
    p = answerQuestion(p, 'q1', true, DAY1);
    expect(p.questions['q1']).toEqual({ correct: 1, wrong: 1, last: true });
    expect(p.xp).toBe(XP.correct);
  });

  it('lists questions missed last time as weak spots', () => {
    let p = answerQuestion(emptyProgress(), 'q1', false, DAY1);
    p = answerQuestion(p, 'q2', true, DAY1);
    expect(weakQuestionIds(p)).toEqual(['q1']);
  });

  it('awards challenge XP only the first time', () => {
    const p = solveChallenge(solveChallenge(emptyProgress(), 'c1', DAY1), 'c1', DAY1);
    expect(p.challenges['c1']).toBe(true);
    expect(p.xp).toBe(XP.challenge);
  });

  it('keeps the best mock score', () => {
    expect(recordMock(recordMock(emptyProgress(), 80), 60).bestMock).toBe(80);
  });
});

describe('topicStats', () => {
  it('is 0% with no progress', () => {
    expect(topicStats(emptyProgress(), null, CONTENT).readiness).toBe(0);
  });

  it('is 100% when everything is mastered, correct and solved', () => {
    let p = emptyProgress();
    for (const c of CONTENT.cards) p = { ...p, cards: { ...p.cards, [c.id]: { box: 5, due: 0, reviews: 5 } } };
    for (const q of CONTENT.questions) p = answerQuestion(p, q.id, true, DAY1);
    for (const c of CONTENT.challenges) p = solveChallenge(p, c.id, DAY1);
    expect(topicStats(p, null, CONTENT).readiness).toBe(100);
    expect(topicStats(p, 'security', CONTENT).readiness).toBe(100);
  });

  it('only counts items from the chosen topic', () => {
    const securityQ = CONTENT.questions.find((q) => q.topic === 'security');
    if (!securityQ) throw new Error('no security question');
    const p = answerQuestion(emptyProgress(), securityQ.id, true, DAY1);
    expect(topicStats(p, 'security', CONTENT).questionsCorrect).toBe(1);
    expect(topicStats(p, 'workflows', CONTENT).questionsCorrect).toBe(0);
  });
});

describe('persistence', () => {
  it('round-trips through storage', () => {
    const p = answerQuestion(rateCard(emptyProgress(), 'a', 'know', DAY1), 'q', true, DAY1);
    saveProgress(localStorage, p);
    expect(loadProgress(localStorage)).toEqual(p);
  });

  it('falls back to empty progress on corrupt JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadProgress(localStorage)).toEqual(emptyProgress());
  });

  it('rejects data that is not a progress file', () => {
    expect(parseProgress({ hello: 'world' })).toBeNull();
    expect(parseProgress([])).toBeNull();
    expect(parseProgress(null)).toBeNull();
  });

  it('drops malformed entries but keeps valid ones', () => {
    const parsed = parseProgress({
      version: 1,
      cards: { ok: { box: 1, due: 5, reviews: 1 }, bad: { box: 'x' } },
      questions: { q: { correct: 1, wrong: 0, last: true }, nope: 7 },
      challenges: { c: true, d: 'yes' },
      xp: -50,
      streak: { count: 3, lastDay: 'not-a-date' },
      dailyGoal: 0,
    });
    expect(parsed).not.toBeNull();
    expect(Object.keys(parsed?.cards ?? {})).toEqual(['ok']);
    expect(Object.keys(parsed?.questions ?? {})).toEqual(['q']);
    expect(parsed?.challenges).toEqual({ c: true });
    expect(parsed?.xp).toBe(0);
    expect(parsed?.streak.lastDay).toBeNull();
    expect(parsed?.dailyGoal).toBe(emptyProgress().dailyGoal);
  });
});
