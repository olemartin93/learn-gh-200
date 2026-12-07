export const TOPIC_IDS = ['workflows', 'consume', 'actions', 'enterprise', 'security'] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

export interface Topic {
  readonly id: TopicId;
  readonly title: string;
  readonly short: string;
  readonly description: string;
  readonly emoji: string;
}

/** A link to an official, trustworthy source (GitHub Docs or Microsoft Learn). */
export interface Source {
  readonly title: string;
  readonly url: string;
}

/** A swipeable TL;DR flashcard. */
export interface Card {
  readonly id: string;
  readonly topic: TopicId;
  readonly title: string;
  /** One-sentence takeaway shown on the front of the card. */
  readonly tldr: string;
  /** Short bullet points shown when the card is flipped. */
  readonly points: readonly string[];
  readonly code?: string;
  readonly source: Source;
}

export interface Question {
  readonly id: string;
  readonly topic: TopicId;
  readonly prompt: string;
  readonly code?: string;
  readonly options: readonly string[];
  /** Indices into `options`. More than one index makes it a "select all that apply" question. */
  readonly answer: readonly number[];
  readonly explanation: string;
  readonly source: Source;
}

interface ChallengeBase {
  readonly id: string;
  readonly topic: TopicId;
  readonly title: string;
  readonly brief: string;
  readonly explanation: string;
  readonly source: Source;
}

/** Fill in the blanks in a YAML snippet. Blanks are written as `{{0}}`, `{{1}}`, ... */
export interface FillChallenge extends ChallengeBase {
  readonly kind: 'fill';
  readonly template: string;
  /** For each blank, the accepted answers (compared case-sensitively after trimming). */
  readonly blanks: readonly (readonly string[])[];
}

/** Put the steps in the correct order. `steps` is listed in the correct order. */
export interface OrderChallenge extends ChallengeBase {
  readonly kind: 'order';
  readonly steps: readonly string[];
}

/** Tap the line that contains the problem. */
export interface SpotChallenge extends ChallengeBase {
  readonly kind: 'spot';
  readonly code: string;
  /** Zero-based line indices that count as a correct answer. */
  readonly lines: readonly number[];
}

export type Challenge = FillChallenge | OrderChallenge | SpotChallenge;

export interface ReferenceItem {
  readonly label: string;
  readonly value: string;
  readonly source: Source;
}

export interface ReferenceSection {
  readonly title: string;
  readonly items: readonly ReferenceItem[];
}
