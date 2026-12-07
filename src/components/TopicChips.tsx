import { TOPICS } from '../data/topics';
import type { TopicId } from '../data/types';

export function TopicChips({ value, onChange }: { value: TopicId | null; onChange: (t: TopicId | null) => void }) {
  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${
      active ? 'bg-brand-500 text-white ring-brand-400' : 'bg-ink-900 text-slate-300 ring-white/10 hover:bg-ink-800'
    }`;
  return (
    <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter by topic">
      <button type="button" className={chip(value === null)} aria-pressed={value === null} onClick={() => { onChange(null); }}>
        All topics
      </button>
      {TOPICS.map((t) => (
        <button key={t.id} type="button" className={chip(value === t.id)} aria-pressed={value === t.id} onClick={() => { onChange(t.id); }}>
          {t.emoji} {t.short}
        </button>
      ))}
    </div>
  );
}
