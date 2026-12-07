import { shuffle } from './random';
import type { Progress } from './progress';
import type { Question, TopicId } from '../data/types';

export type QuizMode = 'quick' | 'topic' | 'weak' | 'mock';

export interface QuizItem {
  readonly question: Question;
  /** Display order of the options, as indices into question.options. */
  readonly order: readonly number[];
}

export const QUICK_SIZE = 10;
export const MOCK_SIZE = 40;
export const MOCK_MINUTES = 60;

interface BuildOptions {
  readonly mode: QuizMode;
  readonly topic?: TopicId;
  readonly progress: Progress;
  readonly random?: () => number;
}

function toItems(questions: readonly Question[], random: () => number): QuizItem[] {
  return questions.map((question) => ({
    question,
    order: shuffle(question.options.map((_, i) => i), random),
  }));
}

/**
 * Builds a quiz. Quick quizzes favour questions you have not seen or got wrong,
 * so short daily sessions cover the whole bank over time.
 */
export function buildQuiz(all: readonly Question[], opts: BuildOptions): QuizItem[] {
  const random = opts.random ?? Math.random;
  const stats = opts.progress.questions;
  switch (opts.mode) {
    case 'topic': {
      const pool = all.filter((q) => q.topic === opts.topic);
      return toItems(shuffle(pool, random), random);
    }
    case 'weak': {
      const pool = all.filter((q) => stats[q.id]?.last === false);
      return toItems(shuffle(pool, random), random);
    }
    case 'mock':
      return toItems(shuffle(all, random).slice(0, MOCK_SIZE), random);
    case 'quick': {
      const priority = (q: Question): number => {
        const s = stats[q.id];
        if (s === undefined) return 1; // unseen
        return s.last ? 2 : 0; // wrong last time comes first
      };
      const ranked = shuffle(all, random).sort((a, b) => priority(a) - priority(b));
      return toItems(ranked.slice(0, QUICK_SIZE), random);
    }
  }
}

export function scorePercent(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}
