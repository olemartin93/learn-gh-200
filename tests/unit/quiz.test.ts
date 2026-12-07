import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../../src/data/questions';
import { answerQuestion, emptyProgress } from '../../src/lib/progress';
import { buildQuiz, MOCK_SIZE, QUICK_SIZE, scorePercent } from '../../src/lib/quiz';
import { seeded, shuffle } from '../../src/lib/random';

const progress = emptyProgress();

describe('shuffle', () => {
  it('keeps every item exactly once', () => {
    const items = Array.from({ length: 50 }, (_, i) => i);
    expect([...shuffle(items, seeded(1))].sort((a, b) => a - b)).toEqual(items);
  });

  it('does not mutate the input', () => {
    const items = [1, 2, 3];
    shuffle(items, seeded(2));
    expect(items).toEqual([1, 2, 3]);
  });
});

describe('buildQuiz', () => {
  it('builds a quick quiz of the right size with shuffled, complete option orders', () => {
    const quiz = buildQuiz(QUESTIONS, { mode: 'quick', progress, random: seeded(3) });
    expect(quiz).toHaveLength(QUICK_SIZE);
    for (const item of quiz) {
      expect([...item.order].sort((a, b) => a - b)).toEqual(item.question.options.map((_, i) => i));
    }
  });

  it('puts missed questions first in a quick quiz', () => {
    const missed = QUESTIONS[5];
    if (!missed) throw new Error('missing');
    const p = answerQuestion(progress, missed.id, false, Date.now());
    const quiz = buildQuiz(QUESTIONS, { mode: 'quick', progress: p, random: seeded(4) });
    expect(quiz[0]?.question.id).toBe(missed.id);
  });

  it('filters by topic', () => {
    const quiz = buildQuiz(QUESTIONS, { mode: 'topic', topic: 'security', progress, random: seeded(5) });
    expect(quiz.length).toBe(QUESTIONS.filter((q) => q.topic === 'security').length);
    expect(quiz.every((i) => i.question.topic === 'security')).toBe(true);
  });

  it('weak mode only contains missed questions', () => {
    const [a, b] = QUESTIONS;
    if (!a || !b) throw new Error('missing');
    const p = answerQuestion(answerQuestion(progress, a.id, false, 0), b.id, true, 0);
    const quiz = buildQuiz(QUESTIONS, { mode: 'weak', progress: p });
    expect(quiz.map((i) => i.question.id)).toEqual([a.id]);
  });

  it('mock exam has unique questions', () => {
    const quiz = buildQuiz(QUESTIONS, { mode: 'mock', progress, random: seeded(6) });
    expect(quiz).toHaveLength(MOCK_SIZE);
    expect(new Set(quiz.map((i) => i.question.id)).size).toBe(MOCK_SIZE);
  });
});

describe('scorePercent', () => {
  it('rounds and handles empty quizzes', () => {
    expect(scorePercent(2, 3)).toBe(67);
    expect(scorePercent(0, 0)).toBe(0);
  });
});
