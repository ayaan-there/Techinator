import type { TechEntry } from '@techinator/shared';
import type { Question, QuestionPredicate } from './types';

export type EvidenceProfile = 'affirmative' | 'negative' | 'tag-absent' | 'missing';

function normalized(value: string): string {
  return value.trim().toLowerCase();
}

export function evaluatePredicate(entry: TechEntry, predicate: QuestionPredicate): boolean {
  switch (predicate.kind) {
    case 'tag':
      return entry.tags.some((tag) => normalized(tag) === normalized(predicate.value));
    case 'type':
      return entry.type === predicate.value;
    case 'open-source':
      return entry.open_source === predicate.value;
    case 'country':
      return normalized(entry.country) === normalized(predicate.value);
    case 'year-known':
      return entry.year !== null;
    case 'year-before':
      return entry.year !== null && entry.year < predicate.value;
    case 'year-after':
      return entry.year !== null && entry.year > predicate.value;
    case 'year-decade':
      return entry.year !== null && Math.floor(entry.year / 10) * 10 === predicate.value;
    case 'year-exact':
      return entry.year === predicate.value;
  }
}

export function evaluateQuestion(entry: TechEntry, question: Question): boolean {
  return evaluatePredicate(entry, question.predicate);
}

/**
 * Distinguishes a definite predicate mismatch from incomplete source metadata.
 * That distinction lets likelihood updates smooth absent tags and null fields.
 */
export function evidenceProfile(entry: TechEntry, question: Question): EvidenceProfile {
  const predicate = question.predicate;
  if (predicate.kind === 'tag') {
    return evaluatePredicate(entry, predicate) ? 'affirmative' : 'tag-absent';
  }
  if (
    entry.open_source === null &&
    predicate.kind === 'open-source'
  ) {
    return 'missing';
  }
  if (
    entry.year === null &&
    (predicate.kind === 'year-before' ||
      predicate.kind === 'year-after' ||
      predicate.kind === 'year-decade' ||
      predicate.kind === 'year-exact')
  ) {
    return 'missing';
  }
  if (predicate.kind === 'country' && entry.country.trim() === '') {
    return 'missing';
  }
  return evaluatePredicate(entry, predicate) ? 'affirmative' : 'negative';
}
