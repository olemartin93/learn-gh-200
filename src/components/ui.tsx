import type { ReactNode } from 'react';
import { Icon } from './Icon';
import type { Source } from '../data/types';

export function CodeBlock({ code, className = '' }: { code: string; className?: string }) {
  return (
    <pre className={`overflow-x-auto rounded-xl bg-ink-950/80 p-3 font-mono text-[12.5px] leading-relaxed text-brand-300 ring-1 ring-white/5 ${className}`}>
      <code>{code}</code>
    </pre>
  );
}

export function SourceLink({ source }: { source: Source }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-brand-400 underline-offset-2 hover:underline"
    >
      <Icon name="external" className="size-3.5" />
      {source.title}
    </a>
  );
}

export function ProgressBar({ value, label, className = '' }: { value: number; label: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={`h-2 overflow-hidden rounded-full bg-ink-700 ${className}`}
    >
      <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-ok-400 transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Ring({ value, size = 120, label }: { value: number; size?: number; label: string }) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${pct}%`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeWidth={stroke} className="text-ink-700" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ring)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          className="transition-[stroke-dashoffset] duration-700"
        />
        <defs>
          <linearGradient id="ring" x1="0" x2="1">
            <stop offset="0" stopColor="#6d84ff" />
            <stop offset="1" stopColor="#3fdc7d" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-2xl font-bold tabular-nums">{pct}%</span>
    </div>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-ink-900 p-4 ring-1 ring-white/5 ${className}`}>{children}</section>;
}

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-4">
      <h1 className="text-2xl font-bold tracking-tight">{children}</h1>
      {sub !== undefined && <p className="mt-1 text-sm text-slate-400">{sub}</p>}
    </div>
  );
}

const BUTTON_STYLES = {
  primary: 'bg-brand-500 text-white hover:bg-brand-400 disabled:bg-ink-700 disabled:text-slate-500',
  secondary: 'bg-ink-800 text-slate-100 ring-1 ring-white/10 hover:bg-ink-700',
  danger: 'bg-red-500/15 text-red-300 ring-1 ring-red-400/30 hover:bg-red-500/25',
  success: 'bg-ok-500 text-ink-950 hover:bg-ok-400',
} as const;

export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  className = '',
  type = 'button',
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: keyof typeof BUTTON_STYLES;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed ${BUTTON_STYLES[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
