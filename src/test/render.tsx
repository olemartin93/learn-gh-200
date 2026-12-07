import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ProgressProvider } from '../lib/ProgressContext';

/** Renders UI inside the router and progress provider, like the real app. */
export function renderWithApp(ui: ReactElement, { route = '/', path = '*' }: { route?: string; path?: string } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ProgressProvider>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </ProgressProvider>
    </MemoryRouter>,
  );
}
