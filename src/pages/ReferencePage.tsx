import { useState } from 'react';
import { PageTitle, Panel, SourceLink } from '../components/ui';
import { EXAM_TIPS, REFERENCE } from '../data/reference';
import { EXAM_LINKS } from '../data/sources';

export function ReferencePage() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const sections = REFERENCE.map((s) => ({
    ...s,
    items: s.items.filter((i) => q === '' || `${s.title} ${i.label} ${i.value}`.toLowerCase().includes(q)),
  })).filter((s) => s.items.length > 0);

  return (
    <div className="space-y-4">
      <PageTitle sub="Numbers and syntax worth memorising. Tap a source to read more.">Cheat sheet</PageTitle>
      <input
        type="search"
        placeholder="Search limits, commands…"
        aria-label="Search the cheat sheet"
        value={query}
        onChange={(e) => { setQuery(e.target.value); }}
        className="w-full rounded-xl bg-ink-900 px-4 py-3 text-sm ring-1 ring-white/10 outline-none placeholder:text-slate-500 focus:ring-brand-400"
      />

      {sections.map((s) => (
        <Panel key={s.title}>
          <h2 className="mb-2 font-semibold">{s.title}</h2>
          <dl className="divide-y divide-white/5">
            {s.items.map((i) => (
              <div key={i.label} className="py-2.5">
                <dt className="text-sm text-slate-400">{i.label}</dt>
                <dd className="mt-0.5 break-words font-medium">{i.value}</dd>
                <dd className="mt-1">
                  <SourceLink source={i.source} />
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
      ))}
      {sections.length === 0 && <p className="text-center text-sm text-slate-400">No matches for “{query}”.</p>}

      {q === '' && (
        <>
          <Panel>
            <h2 className="mb-2 font-semibold">Exam tips</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-200 marker:text-brand-400">
              {EXAM_TIPS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <h2 className="mb-2 font-semibold">Official resources</h2>
            <ul className="space-y-2">
              {EXAM_LINKS.map((l) => (
                <li key={l.url}>
                  <SourceLink source={l} />
                </li>
              ))}
            </ul>
          </Panel>
        </>
      )}
    </div>
  );
}
