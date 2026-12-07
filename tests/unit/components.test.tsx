import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import App from '../../src/App';
import { SwipeCard } from '../../src/components/SwipeCard';
import { CARDS } from '../../src/data/cards';
import { CHALLENGES } from '../../src/data/challenges';
import { QUESTIONS } from '../../src/data/questions';
import { ProgressProvider } from '../../src/lib/ProgressContext';
import { loadProgress } from '../../src/lib/progress';
import { CardsPage } from '../../src/pages/CardsPage';
import { ChallengePage } from '../../src/pages/ChallengePage';
import { QuizPage } from '../../src/pages/QuizPage';
import { renderWithApp } from '../../src/test/render';

const card = CARDS[0];
if (!card) throw new Error('no cards');

describe('SwipeCard', () => {
  it('shows the TL;DR and flips to the details on tap', async () => {
    const user = userEvent.setup();
    render(<SwipeCard card={card} onRate={vi.fn()} />);
    expect(screen.getByText(card.tldr)).toBeInTheDocument();
    await user.click(screen.getByTestId('swipe-card'));
    expect(screen.getByText(card.points[0] ?? '')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: new RegExp(card.source.title) })).toHaveAttribute('href', card.source.url);
  });

  it('rates with the arrow keys', () => {
    vi.useFakeTimers();
    const onRate = vi.fn();
    render(<SwipeCard card={card} onRate={onRate} />);
    const el = screen.getByTestId('swipe-card');
    fireEvent.keyDown(el, { key: 'ArrowRight' });
    act(() => { vi.runAllTimers(); });
    expect(onRate).toHaveBeenLastCalledWith('know');
    vi.useRealTimers();
  });

  it('rates "again" when dragged far enough to the left', () => {
    vi.useFakeTimers();
    const onRate = vi.fn();
    render(<SwipeCard card={card} onRate={onRate} />);
    const el = screen.getByTestId('swipe-card');
    fireEvent.pointerDown(el, { pointerId: 1, clientX: 200, clientY: 100 });
    fireEvent.pointerMove(el, { pointerId: 1, clientX: 50, clientY: 100 });
    fireEvent.pointerUp(el, { pointerId: 1, clientX: 50, clientY: 100 });
    act(() => { vi.runAllTimers(); });
    expect(onRate).toHaveBeenCalledWith('again');
    vi.useRealTimers();
  });

  it('does not rate a short drag', () => {
    vi.useFakeTimers();
    const onRate = vi.fn();
    render(<SwipeCard card={card} onRate={onRate} />);
    const el = screen.getByTestId('swipe-card');
    fireEvent.pointerDown(el, { pointerId: 1, clientX: 200, clientY: 100 });
    fireEvent.pointerMove(el, { pointerId: 1, clientX: 240, clientY: 100 });
    fireEvent.pointerUp(el, { pointerId: 1, clientX: 240, clientY: 100 });
    act(() => { vi.runAllTimers(); });
    expect(onRate).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});

describe('CardsPage', () => {
  it('moves through the deck and saves progress', async () => {
    const user = userEvent.setup();
    renderWithApp(<CardsPage />);
    expect(screen.getByText(`${CARDS.length} left in this session`)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /got it/i }));
    expect(screen.getByText(`${CARDS.length - 1} left in this session`)).toBeInTheDocument();
    expect(loadProgress(localStorage).cards[card.id]?.box).toBe(1);
  });

  it('keeps "again" cards in the session', async () => {
    const user = userEvent.setup();
    renderWithApp(<CardsPage />);
    await user.click(screen.getByRole('button', { name: /again/i }));
    expect(screen.getByText(`${CARDS.length} left in this session`)).toBeInTheDocument();
  });

  it('filters by topic', async () => {
    const user = userEvent.setup();
    renderWithApp(<CardsPage />);
    await user.click(screen.getByRole('button', { name: /security/i }));
    const count = CARDS.filter((c) => c.topic === 'security').length;
    expect(screen.getByText(`${count} left in this session`)).toBeInTheDocument();
  });
});

describe('QuizPage', () => {
  it('offers the quiz modes', () => {
    renderWithApp(<QuizPage />, { route: '/quiz' });
    expect(screen.getByText('Quick quiz')).toBeInTheDocument();
    expect(screen.getByText('Mock exam')).toBeInTheDocument();
    expect(screen.getByText('Weak spots')).toBeInTheDocument();
  });

  it('checks an answer and explains it with a source link', async () => {
    const user = userEvent.setup();
    renderWithApp(<QuizPage />, { route: '/quiz?mode=quick' });
    const heading = screen.getByRole('heading', { level: 1 });
    const question = QUESTIONS.find((q) => q.prompt === heading.textContent);
    if (!question) throw new Error('question not found');
    const correctText = question.options[question.answer[0] ?? 0] ?? '';
    await user.click(screen.getByLabelText(correctText));
    if (question.answer.length > 1) {
      for (const i of question.answer.slice(1)) await user.click(screen.getByLabelText(question.options[i] ?? ''));
    }
    await user.click(screen.getByRole('button', { name: /check answer/i }));
    expect(screen.getByText('Correct!')).toBeInTheDocument();
    expect(screen.getByText(question.explanation)).toBeInTheDocument();
    expect(loadProgress(localStorage).questions[question.id]).toEqual({ correct: 1, wrong: 0, last: true });
  });

  it('shows a friendly message when there are no weak spots', () => {
    renderWithApp(<QuizPage />, { route: '/quiz?mode=weak' });
    expect(screen.getByText('Nothing to review')).toBeInTheDocument();
  });
});

describe('ChallengePage', () => {
  it('solves a fill-in-the-blank challenge', async () => {
    const user = userEvent.setup();
    const c = CHALLENGES.find((x) => x.id === 'ch-fill-trigger');
    if (c?.kind !== 'fill') throw new Error('missing challenge');
    renderWithApp(<ChallengePage />, { route: `/challenges/${c.id}`, path: '/challenges/:id' });
    await user.type(screen.getByLabelText('Blank 1'), 'push');
    await user.type(screen.getByLabelText('Blank 2'), 'workflow_dispatch');
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText(/Correct!/)).toBeInTheDocument();
    expect(loadProgress(localStorage).challenges[c.id]).toBe(true);
  });

  it('marks a wrong spot-the-bug answer and can reveal the answer', async () => {
    const user = userEvent.setup();
    renderWithApp(<ChallengePage />, { route: '/challenges/ch-spot-injection', path: '/challenges/:id' });
    const lines = within(screen.getByRole('radiogroup', { name: 'Code lines' })).getAllByRole('radio');
    await user.click(lines[0] as HTMLElement);
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText(/Not quite/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show answer' }));
    expect(screen.getByText('Here is the answer')).toBeInTheDocument();
    expect(loadProgress(localStorage).challenges['ch-spot-injection']).toBeUndefined();
  });

  it('solves an ordering challenge', async () => {
    const user = userEvent.setup();
    const c = CHALLENGES.find((x) => x.kind === 'order');
    if (c?.kind !== 'order') throw new Error('missing challenge');
    renderWithApp(<ChallengePage />, { route: `/challenges/${c.id}`, path: '/challenges/:id' });
    const pool = screen.getByRole('list', { name: 'Steps to place' });
    for (const step of c.steps) await user.click(within(pool).getByRole('button', { name: step }));
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText(/Correct!/)).toBeInTheDocument();
  });
});

describe('App', () => {
  const renderApp = (route: string) =>
    render(
      <MemoryRouter initialEntries={[route]}>
        <ProgressProvider>
          <App />
        </ProgressProvider>
      </MemoryRouter>,
    );

  it('renders the dashboard with navigation', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: 'Exam readiness' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    for (const label of ['Home', 'Cards', 'Quiz', 'Challenges', 'Cheat sheet']) {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('searches the cheat sheet', async () => {
    const user = userEvent.setup();
    renderApp('/reference');
    await user.type(screen.getByRole('searchbox'), 'matrix');
    expect(screen.getByText('Matrix jobs per run')).toBeInTheDocument();
    expect(screen.queryByText('Secret size')).not.toBeInTheDocument();
  });

  it('shows a not-found page for unknown routes', () => {
    renderApp('/nope');
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });

  it('resets progress from settings after confirmation', async () => {
    const user = userEvent.setup();
    localStorage.setItem('gh200.progress.v1', JSON.stringify({ version: 1, xp: 42 }));
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderApp('/settings');
    expect(screen.getByLabelText('42 experience points')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset progress' }));
    expect(screen.getByLabelText('0 experience points')).toBeInTheDocument();
  });
});
