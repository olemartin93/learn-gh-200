import { describe, expect, it } from 'vitest';
import { CARDS } from '../../src/data/cards';
import { CHALLENGES } from '../../src/data/challenges';
import { QUESTIONS } from '../../src/data/questions';
import { REFERENCE } from '../../src/data/reference';
import { EXAM_LINKS, S, TRUSTED_HOSTS } from '../../src/data/sources';
import { TOPICS } from '../../src/data/topics';
import { TOPIC_IDS, type Source } from '../../src/data/types';
import { parseTemplate } from '../../src/lib/grading';

const contentSources: Source[] = [
  ...CARDS.map((c) => c.source),
  ...QUESTIONS.map((q) => q.source),
  ...CHALLENGES.map((c) => c.source),
  ...REFERENCE.flatMap((s) => s.items.map((i) => i.source)),
];
const allSources: Source[] = [...contentSources, ...EXAM_LINKS];
const knownDocUrls = new Set(Object.values(S).map((s) => s.url));

describe('sources', () => {
  it.each(allSources.map((s) => [s.url, s]))('%s is an https link to a trusted official host', (_url, source) => {
    const url = new URL(source.url);
    expect(url.protocol).toBe('https:');
    expect(TRUSTED_HOSTS).toContain(url.hostname);
    expect(source.title.length).toBeGreaterThan(5);
  });

  it('every docs link in content comes from the verified source list', () => {
    for (const s of contentSources) {
      if (new URL(s.url).hostname === 'docs.github.com') expect(knownDocUrls).toContain(s.url);
    }
  });

  it('source list points at English GitHub Actions docs', () => {
    for (const s of Object.values(S)) expect(s.url).toMatch(/^https:\/\/docs\.github\.com\/en\/actions\/[a-z0-9/_-]+$/);
  });
});

describe('ids', () => {
  it('are unique across cards, questions and challenges', () => {
    const ids = [...CARDS, ...QUESTIONS, ...CHALLENGES].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('topics', () => {
  it('match the topic id list', () => {
    expect(TOPICS.map((t) => t.id)).toEqual([...TOPIC_IDS]);
  });

  it.each(TOPIC_IDS)('%s has enough study material', (topic) => {
    expect(CARDS.filter((c) => c.topic === topic).length).toBeGreaterThanOrEqual(6);
    expect(QUESTIONS.filter((q) => q.topic === topic).length).toBeGreaterThanOrEqual(10);
    expect(CHALLENGES.filter((c) => c.topic === topic).length).toBeGreaterThanOrEqual(2);
  });
});

describe('cards', () => {
  it.each(CARDS.map((c) => [c.id, c]))('%s is well formed', (_id, card) => {
    expect(card.title.trim()).not.toBe('');
    expect(card.tldr.length).toBeLessThanOrEqual(160);
    expect(card.points.length).toBeGreaterThanOrEqual(2);
    expect(card.points.length).toBeLessThanOrEqual(5);
  });
});

describe('questions', () => {
  it.each(QUESTIONS.map((q) => [q.id, q]))('%s is well formed', (_id, q) => {
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    expect(new Set(q.options).size).toBe(q.options.length);
    expect(q.answer.length).toBeGreaterThanOrEqual(1);
    expect(q.answer.length).toBeLessThan(q.options.length);
    expect(new Set(q.answer).size).toBe(q.answer.length);
    for (const i of q.answer) expect(q.options[i]).toBeDefined();
    expect(q.explanation.trim()).not.toBe('');
    if (q.answer.length > 1) expect(q.prompt).toMatch(/select all that apply/i);
  });

  it('has enough questions for a full mock exam', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(40);
  });
});

describe('challenges', () => {
  it.each(CHALLENGES.map((c) => [c.id, c]))('%s is well formed', (_id, c) => {
    switch (c.kind) {
      case 'fill': {
        const blanks = parseTemplate(c.template).flatMap((p) => (p.kind === 'blank' ? [p.index] : []));
        expect(blanks).toEqual(c.blanks.map((_, i) => i));
        for (const accepted of c.blanks) expect(accepted.length).toBeGreaterThan(0);
        break;
      }
      case 'order':
        expect(c.steps.length).toBeGreaterThanOrEqual(3);
        expect(new Set(c.steps).size).toBe(c.steps.length);
        break;
      case 'spot': {
        const lineCount = c.code.split('\n').length;
        expect(c.lines.length).toBeGreaterThan(0);
        for (const l of c.lines) expect(l).toBeLessThan(lineCount);
        break;
      }
    }
  });
});
