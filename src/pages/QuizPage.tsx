import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Icon } from '../components/Icon';
import { Button, CodeBlock, PageTitle, Panel, ProgressBar, SourceLink } from '../components/ui';
import { QUESTIONS } from '../data/questions';
import { TOPICS, topicById } from '../data/topics';
import { TOPIC_IDS, type TopicId } from '../data/types';
import { isCorrectSelection } from '../lib/grading';
import { weakQuestionIds } from '../lib/progress';
import { buildQuiz, MOCK_MINUTES, MOCK_SIZE, QUICK_SIZE, scorePercent, type QuizItem, type QuizMode } from '../lib/quiz';
import { useProgress } from '../lib/useProgress';

const MODES: readonly QuizMode[] = ['quick', 'topic', 'weak', 'mock'];
const PASS_MARK = 70;

function parseMode(v: string | null): QuizMode | null {
  return MODES.find((m) => m === v) ?? null;
}
function parseTopic(v: string | null): TopicId | undefined {
  return TOPIC_IDS.find((t) => t === v);
}

export function QuizPage() {
  const [params, setParams] = useSearchParams();
  const mode = parseMode(params.get('mode'));
  const topic = parseTopic(params.get('topic'));
  const { progress } = useProgress();
  const [run, setRun] = useState(0);

  if (mode === null || (mode === 'topic' && topic === undefined)) {
    return <ModePicker weakCount={weakQuestionIds(progress).length} />;
  }

  return (
    <QuizSession
      key={`${mode}-${topic ?? ''}-${run}`}
      mode={mode}
      {...(topic !== undefined ? { topic } : {})}
      onRestart={() => { setRun((r) => r + 1); }}
      onExit={() => { setParams({}); }}
    />
  );
}

function ModePicker({ weakCount }: { weakCount: number }) {
  const item = 'flex items-center justify-between rounded-2xl bg-ink-900 p-4 ring-1 ring-white/5 transition hover:bg-ink-800';
  return (
    <div>
      <PageTitle sub="Every answer links to the official GitHub documentation.">Quiz</PageTitle>
      <div className="space-y-3">
        <Link to="?mode=quick" className={item}>
          <span>
            <span className="block font-semibold">Quick quiz</span>
            <span className="text-sm text-slate-400">{QUICK_SIZE} questions, new and missed ones first</span>
          </span>
          <Icon name="quiz" className="size-6 text-brand-400" />
        </Link>
        <Link to="?mode=weak" className={item}>
          <span>
            <span className="block font-semibold">Weak spots</span>
            <span className="text-sm text-slate-400">{weakCount === 0 ? 'Questions you miss will show up here' : `${weakCount} questions you missed last time`}</span>
          </span>
          <Icon name="flame" className="size-6 text-amber-300" />
        </Link>
        <Link to="?mode=mock" className={item}>
          <span>
            <span className="block font-semibold">Mock exam</span>
            <span className="text-sm text-slate-400">
              {MOCK_SIZE} questions in {MOCK_MINUTES} minutes, no hints until the end
            </span>
          </span>
          <Icon name="clock" className="size-6 text-ok-400" />
        </Link>
      </div>
      <h2 className="mb-2 mt-6 font-semibold">By topic</h2>
      <div className="grid gap-2">
        {TOPICS.map((t) => (
          <Link key={t.id} to={`?mode=topic&topic=${t.id}`} className="rounded-xl bg-ink-900 px-4 py-3 text-sm ring-1 ring-white/5 hover:bg-ink-800">
            {t.emoji} {t.title} <span className="text-slate-400">· {QUESTIONS.filter((q) => q.topic === t.id).length} questions</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

interface Result {
  readonly item: QuizItem;
  readonly selected: readonly number[];
  readonly correct: boolean;
}

function QuizSession({ mode, topic, onRestart, onExit }: { mode: QuizMode; topic?: TopicId; onRestart: () => void; onExit: () => void }) {
  const { progress, answer, mock } = useProgress();
  const [items] = useState<QuizItem[]>(() => buildQuiz(QUESTIONS, { mode, ...(topic !== undefined ? { topic } : {}), progress }));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [deadline] = useState(() => (mode === 'mock' ? Date.now() + MOCK_MINUTES * 60_000 : null));
  const [finished, setFinished] = useState(false);
  const isMock = mode === 'mock';

  const title = mode === 'topic' && topic !== undefined ? topicById(topic).title : { quick: 'Quick quiz', weak: 'Weak spots', mock: 'Mock exam', topic: 'Quiz' }[mode];

  const finish = (all: Result[]) => {
    setFinished(true);
    if (isMock) mock(scorePercent(all.filter((r) => r.correct).length, items.length));
  };

  if (items.length === 0) {
    return (
      <Panel className="py-10 text-center">
        <h1 className="text-lg font-bold">Nothing to review</h1>
        <p className="mt-1 text-sm text-slate-400">You have no missed questions. Nice work!</p>
        <Button className="mt-5" onClick={onExit}>
          Back to quizzes
        </Button>
      </Panel>
    );
  }

  if (finished) {
    return <Summary title={title} items={items} results={results} isMock={isMock} onRestart={onRestart} onExit={onExit} />;
  }

  const item = items[index];
  if (!item) return null;
  const q = item.question;
  const multi = q.answer.length > 1;
  const correct = isCorrectSelection(selected, q.answer);

  const toggle = (i: number) => {
    if (checked) return;
    setSelected((s) => (multi ? (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]) : [i]));
  };

  const record = (): Result[] => {
    answer(q.id, correct);
    const next = [...results, { item, selected, correct }];
    setResults(next);
    return next;
  };

  const advance = (all: Result[]) => {
    if (index + 1 >= items.length) finish(all);
    else {
      setIndex(index + 1);
      setSelected([]);
      setChecked(false);
    }
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button type="button" onClick={onExit} className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200">
          <Icon name="back" className="size-4" /> {title}
        </button>
        {deadline !== null && <Countdown deadline={deadline} onExpire={() => { finish(results); }} />}
        <span className="text-sm tabular-nums text-slate-400">
          {index + 1}/{items.length}
        </span>
      </div>
      <ProgressBar value={(index / items.length) * 100} label="Quiz progress" className="mb-4" />

      <Panel>
        <p className="mb-1 text-xs text-slate-400">
          {topicById(q.topic).emoji} {topicById(q.topic).short}
          {multi && <span className="ml-2 font-semibold text-amber-300">Select all that apply</span>}
        </p>
        <h1 className="text-lg font-semibold leading-snug">{q.prompt}</h1>
        {q.code !== undefined && <CodeBlock code={q.code} className="mt-3" />}

        <fieldset className="mt-4 space-y-2">
          <legend className="sr-only">Answer options</legend>
          {item.order.map((optIndex) => {
            const isSel = selected.includes(optIndex);
            const isAns = q.answer.includes(optIndex);
            let tone = isSel ? 'bg-brand-500/20 ring-brand-400' : 'bg-ink-800 ring-white/10 hover:bg-ink-700';
            if (checked && isAns) tone = 'bg-ok-500/20 ring-ok-400';
            else if (checked && isSel) tone = 'bg-red-500/15 ring-red-400';
            return (
              <label key={optIndex} className={`flex cursor-pointer items-start gap-3 rounded-xl p-3 text-[15px] ring-1 transition ${tone}`}>
                <input
                  type={multi ? 'checkbox' : 'radio'}
                  name={`q-${q.id}`}
                  className="mt-1 size-4 accent-brand-500"
                  checked={isSel}
                  disabled={checked}
                  onChange={() => { toggle(optIndex); }}
                />
                <span className="flex-1">{q.options[optIndex]}</span>
                {checked && isAns && <Icon name="check" className="size-5 text-ok-400" />}
              </label>
            );
          })}
        </fieldset>

        {checked && (
          <div className={`mt-4 rounded-xl p-3 text-sm ring-1 ${correct ? 'bg-ok-500/10 ring-ok-400/40' : 'bg-red-500/10 ring-red-400/40'}`} role="status">
            <p className="font-semibold">{correct ? 'Correct!' : 'Not quite.'}</p>
            <p className="mt-1 text-slate-200">{q.explanation}</p>
            <div className="mt-2">
              <SourceLink source={q.source} />
            </div>
          </div>
        )}
      </Panel>

      <div className="mt-4">
        {isMock ? (
          <Button className="w-full" disabled={selected.length === 0} onClick={() => { advance(record()); }}>
            {index + 1 >= items.length ? 'Finish exam' : 'Next question'}
          </Button>
        ) : !checked ? (
          <Button
            className="w-full"
            disabled={selected.length === 0}
            onClick={() => {
              setChecked(true);
              record();
            }}
          >
            Check answer
          </Button>
        ) : (
          <Button className="w-full" onClick={() => { advance(results); }}>
            {index + 1 >= items.length ? 'See results' : 'Next question'}
          </Button>
        )}
      </div>
    </div>
  );
}

function Countdown({ deadline, onExpire }: { deadline: number; onExpire: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, deadline - now);
  useEffect(() => {
    const id = window.setInterval(() => { setNow(Date.now()); }, 1000);
    return () => { window.clearInterval(id); };
  }, []);
  useEffect(() => {
    if (left === 0) onExpire();
  }, [left, onExpire]);
  const m = Math.floor(left / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  return (
    <span className={`flex items-center gap-1 text-sm tabular-nums ${m < 5 ? 'text-amber-300' : 'text-slate-300'}`} aria-label={`${m} minutes ${s} seconds left`}>
      <Icon name="clock" className="size-4" />
      {m}:{String(s).padStart(2, '0')}
    </span>
  );
}

function Summary({
  title,
  items,
  results,
  isMock,
  onRestart,
  onExit,
}: {
  title: string;
  items: readonly QuizItem[];
  results: readonly Result[];
  isMock: boolean;
  onRestart: () => void;
  onExit: () => void;
}) {
  const right = results.filter((r) => r.correct).length;
  const pct = scorePercent(right, items.length);
  const missed = results.filter((r) => !r.correct);
  const unanswered = items.length - results.length;
  return (
    <div className="space-y-4">
      <Panel className="text-center">
        <p className="text-sm text-slate-400">{title}</p>
        <p className="mt-1 text-5xl font-bold tabular-nums">{pct}%</p>
        <p className="mt-1 text-slate-300">
          {right} of {items.length} correct{unanswered > 0 ? ` · ${unanswered} unanswered` : ''}
        </p>
        {isMock && (
          <p className={`mt-2 text-sm font-semibold ${pct >= PASS_MARK ? 'text-ok-400' : 'text-amber-300'}`}>
            {pct >= PASS_MARK ? 'Great result — keep it up!' : `Aim for ${PASS_MARK}%+ before booking the exam.`}
          </p>
        )}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onExit}>
            Done
          </Button>
          <Button onClick={onRestart}>Try again</Button>
        </div>
      </Panel>

      {missed.length > 0 && (
        <Panel>
          <h2 className="mb-3 font-semibold">Review what you missed</h2>
          <ul className="space-y-4">
            {missed.map(({ item }) => (
              <li key={item.question.id} className="border-t border-white/5 pt-3 first:border-0 first:pt-0">
                <p className="font-medium">{item.question.prompt}</p>
                <p className="mt-1 text-sm text-ok-400">
                  Answer: {item.question.answer.map((i) => item.question.options[i]).join(' · ')}
                </p>
                <p className="mt-1 text-sm text-slate-300">{item.question.explanation}</p>
                <div className="mt-1">
                  <SourceLink source={item.question.source} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
