import { describe, expect, it } from 'vitest';
import type { FillChallenge } from '../../src/data/types';
import { gradeFill, isCorrectSelection, isOrderCorrect, normalizeBlank, parseTemplate } from '../../src/lib/grading';
import { S } from '../../src/data/sources';

describe('isCorrectSelection', () => {
  it('needs exactly the right options', () => {
    expect(isCorrectSelection([1], [1])).toBe(true);
    expect(isCorrectSelection([2, 0], [0, 2])).toBe(true);
    expect(isCorrectSelection([0], [0, 2])).toBe(false);
    expect(isCorrectSelection([0, 1, 2], [0, 2])).toBe(false);
    expect(isCorrectSelection([], [0])).toBe(false);
  });
});

describe('fill-in grading', () => {
  const challenge: FillChallenge = {
    id: 'x',
    kind: 'fill',
    topic: 'workflows',
    title: 't',
    brief: 'b',
    explanation: 'e',
    source: S.events,
    template: 'on:\n  {{0}}:\n  {{1}}:',
    blanks: [['push'], ['workflow_dispatch']],
  };

  it('normalises whitespace, quotes and a leading $', () => {
    expect(normalizeBlank('  push ')).toBe('push');
    expect(normalizeBlank("'push'")).toBe('push');
    expect(normalizeBlank('$GITHUB_OUTPUT')).toBe('GITHUB_OUTPUT');
  });

  it('grades each blank', () => {
    expect(gradeFill(challenge, ['push', 'workflow_dispatch'])).toEqual([true, true]);
    expect(gradeFill(challenge, ['Push', 'nope'])).toEqual([false, false]);
    expect(gradeFill(challenge, ['push'])).toEqual([true, false]);
  });

  it('parses templates into text and blanks', () => {
    expect(parseTemplate('a {{0}} b {{1}}')).toEqual([
      { kind: 'text', text: 'a ' },
      { kind: 'blank', index: 0 },
      { kind: 'text', text: ' b ' },
      { kind: 'blank', index: 1 },
    ]);
  });
});

describe('isOrderCorrect', () => {
  it('accepts only the exact order', () => {
    expect(isOrderCorrect([0, 1, 2], 3)).toBe(true);
    expect(isOrderCorrect([1, 0, 2], 3)).toBe(false);
    expect(isOrderCorrect([0, 1], 3)).toBe(false);
  });
});
