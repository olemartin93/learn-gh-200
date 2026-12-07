import { Link } from 'react-router';
import { Icon } from '../components/Icon';
import { Panel, ProgressBar, Ring } from '../components/ui';
import { TOPICS } from '../data/topics';
import { CONTENT } from '../lib/content';
import { currentStreak, todayCount, topicStats, weakQuestionIds } from '../lib/progress';
import { buildDeck } from '../lib/srs';
import { useNow } from '../lib/useNow';
import { useProgress } from '../lib/useProgress';

export function HomePage() {
  const { progress } = useProgress();
  const now = useNow();
  const overall = topicStats(progress, null, CONTENT);
  const due = buildDeck(CONTENT.cards, progress.cards, now).length;
  const weak = weakQuestionIds(progress).length;
  const done = todayCount(progress, now);
  const streak = currentStreak(progress, now);

  return (
    <div className="space-y-4">
      <Panel className="flex items-center gap-5">
        <Ring value={overall.readiness} label="Exam readiness" />
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-lg font-bold leading-tight">Exam readiness</h1>
          <p className="text-sm text-slate-400">
            {overall.questionsCorrect}/{overall.questionsTotal} questions right · {overall.cardsMastered}/{overall.cardsTotal} cards mastered ·{' '}
            {overall.challengesSolved}/{overall.challengesTotal} challenges
          </p>
          {progress.bestMock !== null && <p className="text-sm text-slate-300">Best mock exam: {progress.bestMock}%</p>}
        </div>
      </Panel>

      <Panel>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold">Today’s goal</span>
          <span className="tabular-nums text-slate-400">
            {Math.min(done, progress.dailyGoal)}/{progress.dailyGoal} activities
          </span>
        </div>
        <ProgressBar value={(done / progress.dailyGoal) * 100} label="Daily goal" />
        <p className="mt-2 flex items-center gap-1 text-sm text-amber-300">
          <Icon name="flame" className="size-4" />
          {streak === 0 ? 'Start a streak today!' : `${streak}-day streak — keep it going!`}
        </p>
      </Panel>

      <div className="grid grid-cols-2 gap-3">
        <QuickAction to="/cards" title="Swipe cards" sub={due > 0 ? `${due} due now` : 'All caught up'} icon="cards" />
        <QuickAction to="/quiz?mode=quick" title="Quick quiz" sub="10 questions" icon="quiz" />
        <QuickAction to="/quiz?mode=weak" title="Weak spots" sub={weak > 0 ? `${weak} to review` : 'None yet'} icon="flame" />
        <QuickAction to="/challenges" title="Challenges" sub={`${overall.challengesSolved}/${overall.challengesTotal} solved`} icon="puzzle" />
      </div>

      <Panel>
        <h2 className="mb-3 font-semibold">Topics</h2>
        <ul className="space-y-4">
          {TOPICS.map((t) => {
            const s = topicStats(progress, t.id, CONTENT);
            return (
              <li key={t.id}>
                <Link to={`/quiz?mode=topic&topic=${t.id}`} className="block rounded-lg">
                  <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium">
                      {t.emoji} {t.title}
                    </span>
                    <span className="tabular-nums text-slate-400">{s.readiness}%</span>
                  </div>
                  <ProgressBar value={s.readiness} label={`${t.title} readiness`} />
                </Link>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Link to="/quiz?mode=mock" className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-brand-500 to-ok-500 p-4 font-semibold text-white shadow-lg">
        <span>
          Mock exam
          <span className="block text-sm font-normal text-white/85">40 questions · 60 minutes · scored at the end</span>
        </span>
        <Icon name="clock" className="size-8" />
      </Link>
    </div>
  );
}

function QuickAction({ to, title, sub, icon }: { to: string; title: string; sub: string; icon: 'cards' | 'quiz' | 'flame' | 'puzzle' }) {
  return (
    <Link to={to} className="rounded-2xl bg-ink-900 p-4 ring-1 ring-white/5 transition hover:bg-ink-800 active:scale-[0.98]">
      <Icon name={icon} className="mb-2 size-6 text-brand-400" />
      <span className="block font-semibold">{title}</span>
      <span className="block text-xs text-slate-400">{sub}</span>
    </Link>
  );
}
