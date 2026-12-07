import type { FillChallenge } from '../data/types';

/** Exact-set comparison: every correct option chosen and nothing else. */
export function isCorrectSelection(selected: readonly number[], answer: readonly number[]): boolean {
  if (selected.length !== answer.length) return false;
  const want = new Set(answer);
  return selected.every((i) => want.has(i));
}

/** Normalises a typed answer: trims, strips surrounding quotes and a leading $. */
export function normalizeBlank(value: string): string {
  return value.trim().replace(/^['"]|['"]$/g, '').replace(/^\$/, '').trim();
}

export function gradeFill(challenge: FillChallenge, answers: readonly string[]): boolean[] {
  return challenge.blanks.map((accepted, i) => {
    const given = normalizeBlank(answers[i] ?? '');
    return accepted.some((a) => a === given);
  });
}

export function isOrderCorrect(order: readonly number[], length: number): boolean {
  return order.length === length && order.every((v, i) => v === i);
}

/** Splits a fill template into text parts and blank indices. */
export type TemplatePart = { readonly kind: 'text'; readonly text: string } | { readonly kind: 'blank'; readonly index: number };

export function parseTemplate(template: string): TemplatePart[] {
  const parts: TemplatePart[] = [];
  const re = /\{\{(\d+)\}\}/g;
  let last = 0;
  for (let m = re.exec(template); m !== null; m = re.exec(template)) {
    if (m.index > last) parts.push({ kind: 'text', text: template.slice(last, m.index) });
    parts.push({ kind: 'blank', index: Number(m[1]) });
    last = m.index + m[0].length;
  }
  if (last < template.length) parts.push({ kind: 'text', text: template.slice(last) });
  return parts;
}
