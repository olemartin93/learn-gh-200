import { Link } from 'react-router';
import { Icon } from '../components/Icon';
import { PageTitle } from '../components/ui';
import { CHALLENGES } from '../data/challenges';
import { topicById } from '../data/topics';
import type { Challenge } from '../data/types';
import { KIND_LABEL } from '../lib/content';
import { useProgress } from '../lib/useProgress';

const KINDS: readonly Challenge['kind'][] = ['fill', 'spot', 'order'];

export function ChallengesPage() {
  const { progress } = useProgress();
  const solved = CHALLENGES.filter((c) => progress.challenges[c.id] === true).length;
  return (
    <div>
      <PageTitle sub={`${solved}/${CHALLENGES.length} solved · hands-on practice with real workflow syntax`}>Challenges</PageTitle>
      {KINDS.map((kind) => (
        <section key={kind} className="mb-6">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">{KIND_LABEL[kind]}</h2>
          <ul className="space-y-2">
            {CHALLENGES.filter((c) => c.kind === kind).map((c) => {
              const done = progress.challenges[c.id] === true;
              return (
                <li key={c.id}>
                  <Link to={`/challenges/${c.id}`} className="flex items-center gap-3 rounded-xl bg-ink-900 p-3 ring-1 ring-white/5 transition hover:bg-ink-800">
                    <span className={`grid size-8 shrink-0 place-items-center rounded-full ${done ? 'bg-ok-500 text-ink-950' : 'bg-ink-700 text-slate-400'}`}>
                      {done ? <Icon name="check" className="size-5" /> : <span className="text-sm">{topicById(c.topic).emoji}</span>}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{c.title}</span>
                      <span className="block truncate text-xs text-slate-400">{c.brief}</span>
                    </span>
                    {done && <span className="sr-only">Solved</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
