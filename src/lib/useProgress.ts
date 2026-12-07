import { use } from 'react';
import { ProgressContext, type ProgressApi } from './ProgressContext';

export function useProgress(): ProgressApi {
  const api = use(ProgressContext);
  if (api === null) throw new Error('useProgress must be used inside <ProgressProvider>');
  return api;
}
