import { useState } from 'react';
import { SwipeCard } from '../components/SwipeCard';
import { TopicChips } from '../components/TopicChips';
import { Button, PageTitle, Panel } from '../components/ui';
import { CARDS } from '../data/cards';
import type { Card, TopicId } from '../data/types';
import { buildDeck, isMastered, type Rating } from '../lib/srs';
import { useProgress } from '../lib/useProgress';

export function CardsPage() {
  const { progress, rate } = useProgress();
  const [topic, setTopic] = useState<TopicId | null>(null);
  const [cram, setCram] = useState(false);

  const makeQueue = (t: TopicId | null, all: boolean): Card[] => {
    const inTopic = CARDS.filter((c) => t === null || c.topic === t);
    return all ? [...inTopic] : buildDeck(inTopic, progress.cards, Date.now());
  };
  // The queue is fixed for a session so cards rated "again" can move to the back.
  const [queue, setQueue] = useState<Card[]>(() => makeQueue(null, false));
  const pool = CARDS.filter((c) => topic === null || c.topic === topic);

  const current = queue[0];
  const mastered = pool.filter((c) => isMastered(progress.cards[c.id])).length;

  const onRate = (rating: Rating) => {
    if (!current) return;
    rate(current.id, rating);
    setQueue((q) => {
      const [head, ...rest] = q;
      return rating === 'again' && head ? [...rest, head] : rest;
    });
  };

  return (
    <div>
      <PageTitle sub="Tap to flip. Swipe right if you know it, left to see it again.">TL;DR cards</PageTitle>
      <TopicChips
        value={topic}
        onChange={(t) => {
          setTopic(t);
          setCram(false);
          setQueue(makeQueue(t, false));
        }}
      />
      <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
        <span>
          {queue.length} left in this session{cram ? ' (review all)' : ''}
        </span>
        <span>
          {mastered}/{pool.length} mastered
        </span>
      </div>

      {current ? (
        <>
          <SwipeCard key={`${current.id}-${queue.length}`} card={current} onRate={onRate} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => { onRate('again'); }}>
              ← Again
            </Button>
            <Button variant="success" onClick={() => { onRate('know'); }}>
              Got it →
            </Button>
          </div>
        </>
      ) : (
        <Panel className="py-10 text-center">
          <p className="text-4xl" aria-hidden="true">🎉</p>
          <h2 className="mt-2 text-lg font-bold">All caught up!</h2>
          <p className="mt-1 text-sm text-slate-400">Cards come back when they are due, using spaced repetition.</p>
          <Button
            className="mt-5"
            onClick={() => {
              setCram(true);
              setQueue(makeQueue(topic, true));
            }}
          >
            Review all {pool.length} cards anyway
          </Button>
        </Panel>
      )}
    </div>
  );
}
