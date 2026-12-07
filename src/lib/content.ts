import { CARDS } from '../data/cards';
import { CHALLENGES } from '../data/challenges';
import { QUESTIONS } from '../data/questions';
import type { Challenge } from '../data/types';

export const CONTENT = { cards: CARDS, questions: QUESTIONS, challenges: CHALLENGES } as const;

export const KIND_LABEL: Readonly<Record<Challenge['kind'], string>> = {
  fill: 'Fill in the YAML',
  order: 'Put in order',
  spot: 'Spot the bug',
};
