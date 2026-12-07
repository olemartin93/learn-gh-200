import { useRef, useState } from 'react';
import { Button, PageTitle, Panel, SourceLink } from '../components/ui';
import { EXAM_LINKS } from '../data/sources';
import { parseProgress } from '../lib/progress';
import { useProgress } from '../lib/useProgress';

const GOALS = [10, 20, 30, 50] as const;

export function SettingsPage() {
  const { progress, setDailyGoal, replace, reset } = useProgress();
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const exportProgress = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gh-200-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Progress exported.');
  };

  const importProgress = async (file: File) => {
    try {
      const parsed = parseProgress(JSON.parse(await file.text()));
      if (parsed === null) throw new Error('invalid');
      replace(parsed);
      setMessage('Progress imported.');
    } catch {
      setMessage('That file is not a GH-200 progress backup.');
    }
  };

  return (
    <div className="space-y-4">
      <PageTitle>Settings</PageTitle>

      <Panel>
        <h2 className="mb-2 font-semibold">Daily goal</h2>
        <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Daily goal">
          {GOALS.map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={progress.dailyGoal === g}
              onClick={() => { setDailyGoal(g); }}
              className={`min-h-11 rounded-xl text-sm font-semibold ring-1 ${progress.dailyGoal === g ? 'bg-brand-500 text-white ring-brand-400' : 'bg-ink-800 ring-white/10'}`}
            >
              {g}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400">Cards swiped, questions answered and challenges solved all count.</p>
      </Panel>

      <Panel>
        <h2 className="mb-1 font-semibold">Your data</h2>
        <p className="mb-3 text-sm text-slate-400">Progress is stored only on this device. Nothing is sent anywhere. Export a backup to move it to another device.</p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={exportProgress}>
            Export
          </Button>
          <Button variant="secondary" onClick={() => fileInput.current?.click()}>
            Import
          </Button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Import progress file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void importProgress(file);
            e.target.value = '';
          }}
        />
        <Button
          variant="danger"
          className="mt-2 w-full"
          onClick={() => {
            if (window.confirm('Reset all progress? This cannot be undone.')) {
              reset();
              setMessage('Progress reset.');
            }
          }}
        >
          Reset progress
        </Button>
        {message !== null && (
          <p role="status" className="mt-2 text-sm text-brand-300">
            {message}
          </p>
        )}
      </Panel>

      <Panel>
        <h2 className="mb-1 font-semibold">About</h2>
        <p className="text-sm text-slate-300">
          GH-200 is an unofficial, independent study companion for the Microsoft GH-200 (GitHub Actions) exam. It is not affiliated with or endorsed by
          Microsoft or GitHub. Every card, question and challenge links to the official GitHub documentation it is based on. Check the official study
          guide for the current exam skills.
        </p>
        <ul className="mt-3 space-y-2">
          {EXAM_LINKS.map((l) => (
            <li key={l.url}>
              <SourceLink source={l} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">Version {__APP_VERSION__} · content checked against GitHub Docs, {__CONTENT_DATE__}</p>
      </Panel>
    </div>
  );
}
