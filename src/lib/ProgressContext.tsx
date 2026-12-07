import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  answerQuestion,
  emptyProgress,
  loadProgress,
  rateCard,
  recordMock,
  saveProgress,
  solveChallenge,
  type Progress,
} from './progress';
import type { Rating } from './srs';

export interface ProgressApi {
  readonly progress: Progress;
  readonly rate: (cardId: string, rating: Rating) => void;
  readonly answer: (questionId: string, correct: boolean) => void;
  readonly solve: (challengeId: string) => void;
  readonly mock: (percent: number) => void;
  readonly setDailyGoal: (goal: number) => void;
  readonly replace: (progress: Progress) => void;
  readonly reset: () => void;
}

export const ProgressContext = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children, now = Date.now }: { children: ReactNode; now?: () => number }) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(localStorage));

  useEffect(() => {
    saveProgress(localStorage, progress);
  }, [progress]);

  const rate = useCallback((id: string, r: Rating) => { setProgress((p) => rateCard(p, id, r, now())); }, [now]);
  const answer = useCallback((id: string, ok: boolean) => { setProgress((p) => answerQuestion(p, id, ok, now())); }, [now]);
  const solve = useCallback((id: string) => { setProgress((p) => solveChallenge(p, id, now())); }, [now]);
  const mock = useCallback((pct: number) => { setProgress((p) => recordMock(p, pct)); }, []);
  const setDailyGoal = useCallback((goal: number) => { setProgress((p) => ({ ...p, dailyGoal: goal })); }, []);
  const replace = useCallback((p: Progress) => { setProgress(p); }, []);
  const reset = useCallback(() => { setProgress(emptyProgress()); }, []);

  const api = useMemo<ProgressApi>(
    () => ({ progress, rate, answer, solve, mock, setDailyGoal, replace, reset }),
    [progress, rate, answer, solve, mock, setDailyGoal, replace, reset],
  );
  return <ProgressContext value={api}>{children}</ProgressContext>;
}
