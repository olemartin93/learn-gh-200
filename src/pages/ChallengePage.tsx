import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Icon } from '../components/Icon';
import { Button, Panel, SourceLink } from '../components/ui';
import { CHALLENGES } from '../data/challenges';
import { topicById } from '../data/topics';
import type { Challenge, FillChallenge, OrderChallenge, SpotChallenge } from '../data/types';
import { KIND_LABEL } from '../lib/content';
import { gradeFill, isOrderCorrect, parseTemplate } from '../lib/grading';
import { shuffle } from '../lib/random';
import { useProgress } from '../lib/useProgress';
import { NotFoundPage } from './NotFoundPage';

type Status = 'idle' | 'wrong' | 'right' | 'revealed';

export function ChallengePage() {
  const { id } = useParams();
  const challenge = CHALLENGES.find((c) => c.id === id);
  if (!challenge) return <NotFoundPage />;
  return <ChallengeView key={challenge.id} challenge={challenge} />;
}

function ChallengeView({ challenge }: { challenge: Challenge }) {
  const { progress, solve } = useProgress();
  const [status, setStatus] = useState<Status>('idle');
  const index = CHALLENGES.findIndex((c) => c.id === challenge.id);
  const next = CHALLENGES[(index + 1) % CHALLENGES.length];
  const solvedBefore = progress.challenges[challenge.id] === true;

  const onResult = (ok: boolean) => {
    setStatus(ok ? 'right' : 'wrong');
    if (ok) solve(challenge.id);
  };
  const done = status === 'right' || status === 'revealed';

  return (
    <div>
      <Link to="/challenges" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200">
        <Icon name="back" className="size-4" /> All challenges
      </Link>
      <p className="text-xs text-slate-400">
        {KIND_LABEL[challenge.kind]} · {topicById(challenge.topic).emoji} {topicById(challenge.topic).short}
        {solvedBefore && <span className="ml-2 text-ok-400">✓ solved</span>}
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight">{challenge.title}</h1>
      <p className="mb-4 mt-1 text-slate-300">{challenge.brief}</p>

      {challenge.kind === 'fill' && <FillView c={challenge} status={status} onResult={onResult} />}
      {challenge.kind === 'order' && <OrderView c={challenge} status={status} onResult={onResult} />}
      {challenge.kind === 'spot' && <SpotView c={challenge} status={status} onResult={onResult} />}

      {status === 'wrong' && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-red-500/10 p-3 text-sm ring-1 ring-red-400/40" role="status">
          <span>Not quite — try again.</span>
          <Button variant="secondary" className="min-h-9 px-3 py-1.5" onClick={() => { setStatus('revealed'); }}>
            Show answer
          </Button>
        </div>
      )}

      {done && (
        <Panel className={`mt-4 ring-1 ${status === 'right' ? 'ring-ok-400/40' : 'ring-amber-300/40'}`}>
          <p role="status" className="font-semibold">
            {status === 'right' ? '🎉 Correct!' : 'Here is the answer'}
          </p>
          <p className="mt-1 text-sm text-slate-200">{challenge.explanation}</p>
          <div className="mt-2">
            <SourceLink source={challenge.source} />
          </div>
          {next && (
            <Link to={`/challenges/${next.id}`} className="mt-4 flex min-h-11 items-center justify-center rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-400">
              Next challenge →
            </Link>
          )}
        </Panel>
      )}
    </div>
  );
}

interface ViewProps<T> {
  c: T;
  status: Status;
  onResult: (ok: boolean) => void;
}

function FillView({ c, status, onResult }: ViewProps<FillChallenge>) {
  const [values, setValues] = useState<string[]>(() => c.blanks.map(() => ''));
  const [marks, setMarks] = useState<boolean[] | null>(null);
  const parts = parseTemplate(c.template);
  const revealed = status === 'revealed';
  const locked = status === 'right' || revealed;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const graded = gradeFill(c, values);
        setMarks(graded);
        onResult(graded.every(Boolean));
      }}
    >
      <pre className="overflow-x-auto rounded-xl bg-ink-950/80 p-3 font-mono text-[13px] leading-7 text-brand-300 ring-1 ring-white/5">
        {parts.map((part, i) => {
          if (part.kind === 'text') return <span key={i}>{part.text}</span>;
          const accepted = c.blanks[part.index] ?? [''];
          const expected = accepted[0] ?? '';
          const mark = marks?.[part.index];
          const tone = revealed ? 'ring-amber-300' : mark === true ? 'ring-ok-400' : mark === false ? 'ring-red-400' : 'ring-brand-400/60';
          return (
            <input
              key={i}
              aria-label={`Blank ${part.index + 1}`}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              disabled={locked}
              value={revealed ? expected : (values[part.index] ?? '')}
              onChange={(e) => {
                const v = e.target.value;
                setValues((old) => old.map((x, j) => (j === part.index ? v : x)));
                setMarks(null);
              }}
              className={`mx-0.5 rounded-md bg-ink-800 px-1.5 py-0.5 font-mono text-slate-100 ring-1 outline-none ${tone}`}
              style={{ width: `${Math.max(expected.length, 4) + 2}ch` }}
            />
          );
        })}
      </pre>
      {!locked && (
        <Button type="submit" className="mt-4 w-full" disabled={values.some((v) => v.trim() === '')}>
          Check
        </Button>
      )}
    </form>
  );
}

function OrderView({ c, status, onResult }: ViewProps<OrderChallenge>) {
  const [pool] = useState<number[]>(() => {
    const ids = c.steps.map((_, i) => i);
    let s = shuffle(ids);
    // Make sure the puzzle does not start already solved.
    while (s.every((v, i) => v === i) && ids.length > 1) s = shuffle(ids);
    return s;
  });
  const [picked, setPicked] = useState<number[]>([]);
  const revealed = status === 'revealed';
  const locked = status === 'right' || revealed;
  const shown = revealed ? c.steps.map((_, i) => i) : picked;

  return (
    <div>
      <ol className="space-y-2" aria-label="Your order">
        {shown.map((stepIndex, pos) => (
          <li key={stepIndex}>
            <button
              type="button"
              disabled={locked}
              onClick={() => { setPicked((p) => p.filter((x) => x !== stepIndex)); }}
              className="flex w-full items-start gap-3 rounded-xl bg-brand-500/15 p-3 text-left text-sm ring-1 ring-brand-400/50 disabled:cursor-default"
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-500 text-xs font-bold text-white">{pos + 1}</span>
              <span className="flex-1">{c.steps[stepIndex]}</span>
            </button>
          </li>
        ))}
        {shown.length === 0 && <li className="rounded-xl border border-dashed border-white/15 p-4 text-center text-sm text-slate-400">Tap the steps below in the right order</li>}
      </ol>

      {!locked && (
        <>
          <ul className="mt-4 space-y-2" aria-label="Steps to place">
            {pool
              .filter((i) => !picked.includes(i))
              .map((i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => { setPicked((p) => [...p, i]); }}
                    className="w-full rounded-xl bg-ink-800 p-3 text-left text-sm ring-1 ring-white/10 hover:bg-ink-700"
                  >
                    {c.steps[i]}
                  </button>
                </li>
              ))}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => { setPicked([]); }} disabled={picked.length === 0}>
              Reset
            </Button>
            <Button onClick={() => { onResult(isOrderCorrect(picked, c.steps.length)); }} disabled={picked.length !== c.steps.length}>
              Check
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function SpotView({ c, status, onResult }: ViewProps<SpotChallenge>) {
  const [line, setLine] = useState<number | null>(null);
  const lines = c.code.split('\n');
  const revealed = status === 'revealed';
  const locked = status === 'right' || revealed;

  return (
    <div>
      <div className="overflow-x-auto rounded-xl bg-ink-950/80 py-2 font-mono text-[13px] ring-1 ring-white/5" role="radiogroup" aria-label="Code lines">
        {lines.map((text, i) => {
          const isAnswer = c.lines.includes(i);
          const isSel = line === i;
          let tone = isSel ? 'bg-brand-500/25' : 'hover:bg-ink-800';
          if ((revealed || status === 'right') && isAnswer) tone = 'bg-ok-500/25';
          else if (status === 'wrong' && isSel) tone = 'bg-red-500/20';
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={isSel}
              aria-label={`Line ${i + 1}: ${text.trim() || 'blank'}`}
              disabled={locked}
              onClick={() => { setLine(i); }}
              className={`flex w-full min-w-max items-start gap-3 px-3 py-1 text-left whitespace-pre ${tone}`}
            >
              <span className="w-5 shrink-0 select-none text-right text-slate-500">{i + 1}</span>
              <span className="text-brand-300">{text || ' '}</span>
            </button>
          );
        })}
      </div>
      {!locked && (
        <Button className="mt-4 w-full" disabled={line === null} onClick={() => { onResult(line !== null && c.lines.includes(line)); }}>
          Check
        </Button>
      )}
    </div>
  );
}
