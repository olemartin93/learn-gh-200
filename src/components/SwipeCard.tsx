import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { CodeBlock, SourceLink } from './ui';
import { topicById } from '../data/topics';
import type { Card } from '../data/types';
import type { Rating } from '../lib/srs';

/** Distance in px a card must be dragged to count as a swipe. */
export const SWIPE_THRESHOLD = 90;
/** Movement in px under which a pointer interaction is treated as a tap. */
const TAP_SLOP = 8;

interface Props {
  card: Card;
  onRate: (rating: Rating) => void;
}

/**
 * A flashcard you can flip (tap / Space) and swipe:
 * right = "Got it", left = "Again". Arrow keys do the same.
 */
export function SwipeCard({ card, onRate }: Props) {
  const [flipped, setFlipped] = useState(false);
  const [dx, setDx] = useState(0);
  const [leaving, setLeaving] = useState<Rating | null>(null);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const moved = useRef(false);

  const finish = (rating: Rating) => {
    setLeaving(rating);
    window.setTimeout(() => {
      onRate(rating);
    }, 180);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a')) return; // let links work
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    moved.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (s?.id !== e.pointerId) return;
    const x = e.clientX - s.x;
    if (Math.abs(x) > TAP_SLOP) moved.current = true;
    setDx(x);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (s?.id !== e.pointerId) return;
    start.current = null;
    setDragging(false);
    if (!moved.current) {
      setDx(0);
      setFlipped((f) => !f);
      return;
    }
    if (dx > SWIPE_THRESHOLD) finish('know');
    else if (dx < -SWIPE_THRESHOLD) finish('again');
    else setDx(0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') finish('know');
    else if (e.key === 'ArrowLeft') finish('again');
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setFlipped((f) => !f);
    }
  };

  const offset = leaving === 'know' ? 600 : leaving === 'again' ? -600 : dx;
  const hint = offset > 30 ? 'know' : offset < -30 ? 'again' : null;
  const topic = topicById(card.topic);

  return (
    <div className="relative">
      <div
        role="group"
        aria-roledescription="flashcard"
        aria-label={`${card.title}. ${flipped ? 'Showing details' : 'Showing summary'}. Tap to flip, swipe right if you know it, left to see it again.`}
        tabIndex={0}
        data-testid="swipe-card"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          start.current = null;
          setDragging(false);
          setDx(0);
        }}
        onKeyDown={onKeyDown}
        className={`relative min-h-[26rem] cursor-grab touch-pan-y select-none rounded-3xl bg-gradient-to-b from-ink-800 to-ink-900 p-5 shadow-2xl shadow-black/40 ring-1 ring-white/10 active:cursor-grabbing ${
          dragging ? '' : 'transition-transform duration-200'
        }`}
        style={{ transform: `translateX(${offset}px) rotate(${offset / 18}deg)`, opacity: leaving ? 0 : 1 }}
      >
        <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
          <span>
            {topic.emoji} {topic.short}
          </span>
          <span>{flipped ? 'Details' : 'TL;DR'} · tap to flip</span>
        </div>
        <h2 className="text-xl font-bold leading-snug">{card.title}</h2>

        {!flipped ? (
          <p className="mt-4 text-lg leading-relaxed text-slate-200">{card.tldr}</p>
        ) : (
          <div className="mt-3 space-y-3">
            <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-slate-200 marker:text-brand-400">
              {card.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {card.code !== undefined && <CodeBlock code={card.code} />}
            <SourceLink source={card.source} />
          </div>
        )}

        {hint !== null && (
          <span
            className={`pointer-events-none absolute top-5 rounded-lg px-3 py-1 text-sm font-bold ring-2 ${
              hint === 'know' ? 'left-5 -rotate-12 text-ok-400 ring-ok-400' : 'right-5 rotate-12 text-amber-300 ring-amber-300'
            }`}
            aria-hidden="true"
          >
            {hint === 'know' ? 'GOT IT' : 'AGAIN'}
          </span>
        )}
      </div>
    </div>
  );
}
