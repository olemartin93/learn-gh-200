import { NavLink, Link, Outlet } from 'react-router';
import { Icon, type IconName } from './Icon';
import { UpdatePrompt } from './UpdatePrompt';
import { useProgress } from '../lib/useProgress';
import { currentStreak } from '../lib/progress';
import { useNow } from '../lib/useNow';

const TABS: readonly { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/cards', label: 'Cards', icon: 'cards' },
  { to: '/quiz', label: 'Quiz', icon: 'quiz' },
  { to: '/challenges', label: 'Challenges', icon: 'puzzle' },
  { to: '/reference', label: 'Cheat sheet', icon: 'book' },
];

export function Layout() {
  const { progress } = useProgress();
  const streak = currentStreak(progress, useNow());
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded focus:bg-ink-800 focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-20 flex items-center justify-between bg-ink-950/85 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur">
        <Link to="/" className="flex items-center gap-2 font-bold tracking-tight">
          <img src="favicon.svg" alt="" className="size-7 rounded-lg" />
          GH-200
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-amber-300" title="Day streak" aria-label={`${streak} day streak`}>
            <Icon name="flame" className="size-5" />
            <span className="tabular-nums">{streak}</span>
          </span>
          <span className="rounded-full bg-ink-800 px-2.5 py-1 text-xs font-semibold tabular-nums text-brand-300" aria-label={`${progress.xp} experience points`}>
            {progress.xp} XP
          </span>
          <Link to="/settings" aria-label="Settings" className="rounded-lg p-1.5 text-slate-300 hover:bg-ink-800">
            <Icon name="gear" className="size-5" />
          </Link>
        </div>
      </header>

      <main id="main" className="flex-1 px-4 pb-28 pt-2">
        <Outlet />
      </main>

      <UpdatePrompt />

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-white/5 bg-ink-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {TABS.map((t) => (
            <li key={t.to}>
              <NavLink
                to={t.to}
                end={t.to === '/'}
                className={({ isActive }) =>
                  `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${isActive ? 'text-brand-300' : 'text-slate-400'}`
                }
              >
                <Icon name={t.icon} className="size-6" />
                {t.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
