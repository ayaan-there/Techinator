import { ENTRY_TYPES, type TechEntry } from '@techinator/shared';
import type { Question, QuestionPredicate } from './types';

const TAG_LABELS: Record<string, string> = {
  ai: 'Is it associated with artificial intelligence?',
  'machine-learning': 'Is it associated with machine learning?',
  indian: 'Is it Indian or Indian-founded?',
  'web-development': 'Is it used for web development?',
  'developer-tools': 'Is it mainly a developer tool?',
  'open-source': 'Is it open source?',
  'mobile-development': 'Is it associated with mobile development?',
  'data-science': 'Is it associated with data science?',
  'cloud-computing': 'Is it associated with cloud computing?',
  'operating-system': 'Is it an operating system or kernel?',
  'programming-language': 'Is it a programming language?',
  'startup-founder': 'Is it known for founding a startup?',
  'big-tech': 'Is it associated with a major global tech company?',
  cybersecurity: 'Is it associated with cybersecurity?',
  databases: 'Is it associated with databases?',
  'version-control': 'Is it associated with version control?',
  'social-media': 'Is it associated with social media?',
  ecommerce: 'Is it associated with e-commerce?',
  fintech: 'Is it associated with financial technology?',
  gaming: 'Is it associated with gaming?',
  hardware: 'Is it associated with hardware?',
  'web-browser': 'Is it a web browser or browser engine?',
  'functional-programming': 'Is it associated with functional programming?',
  'object-oriented': 'Is it associated with object-oriented programming?',
  'static-typing': 'Is it associated with static typing?',
  'dynamic-typing': 'Is it associated with dynamic typing?',
};

function humanizeTag(tag: string) {
  const label = TAG_LABELS[tag];
  if (label) return label;
  const letterTag = tag.match(/^name-letter-([a-z])$/);
  if (letterTag?.[1]) return `Does its name contain the letter ${letterTag[1].toUpperCase()}?`;
  const initialTag = tag.match(/^name-starts-([a-z])$/);
  if (initialTag?.[1]) return `Does its name start with ${initialTag[1].toUpperCase()}?`;
  const lengthTag = tag.match(/^name-length-(tiny|short|medium|long)$/);
  if (lengthTag?.[1]) {
    const descriptions = { tiny: 'six characters or fewer', short: 'seven to ten characters', medium: 'eleven to fifteen characters', long: 'more than fifteen characters' } as const;
    return `Is its name ${descriptions[lengthTag[1] as keyof typeof descriptions]}?`;
  }
  if (tag === 'name-words-one') return 'Is it a single-word name?';
  if (tag === 'name-words-two') return 'Does its name have exactly two words?';
  if (tag === 'name-words-three-plus') return 'Does its name have at least three words?';
  if (tag === 'name-letter-count-even') return 'Does its name use an even number of distinct letters?';
  if (tag === 'name-letter-count-odd') return 'Does its name use an odd number of distinct letters?';
  if (tag === 'name-has-hyphen') return 'Does its name contain a hyphen?';
  if (tag === 'name-has-dot') return 'Does its name contain a period?';
  const words = tag.replaceAll('-', ' ');
  return `Is it associated with ${words}?`;
}

function predicateId(predicate: QuestionPredicate) {
  switch (predicate.kind) {
    case 'year-known': return 'year:known';
    case 'open-source': return `open-source:${String(predicate.value)}`;
    default: return `${predicate.kind}:${String(predicate.value)}`;
  }
}

function predicateText(predicate: QuestionPredicate) {
  switch (predicate.kind) {
    case 'tag': return humanizeTag(predicate.value);
    case 'type': return predicate.value === 'person' ? 'Is it a person?' : `Is it a ${predicate.value}?`;
    case 'open-source': return predicate.value ? 'Is it open source?' : 'Is it proprietary or closed source?';
    case 'country': return `Is it primarily associated with ${predicate.value}?`;
    case 'year-known': return 'Does it have a known creation or birth year?';
    case 'year-before': return `Was it created or born before ${predicate.value}?`;
    case 'year-after': return `Was it created or born after ${predicate.value}?`;
    case 'year-decade': return `Was it created or born in the ${predicate.value}s?`;
    case 'year-exact': return `Was it created or born in ${predicate.value}?`;
  }
}

export function questionFromPredicate(predicate: QuestionPredicate): Question {
  return { id: predicateId(predicate), text: predicateText(predicate), predicate };
}

export function generateQuestions(entries: readonly TechEntry[]): Question[] {
  const predicates = new Map<string, QuestionPredicate>();
  const add = (predicate: QuestionPredicate) => predicates.set(predicateId(predicate), predicate);

  for (const type of ENTRY_TYPES) {
    if (entries.some((entry) => entry.type === type)) add({ kind: 'type', value: type });
  }
  for (const openSource of [true, false]) {
    if (entries.some((entry) => entry.open_source === openSource)) add({ kind: 'open-source', value: openSource });
  }

  const tags = new Set<string>();
  const countries = new Set<string>();
  const years = new Set<number>();
  for (const entry of entries) {
    for (const tag of entry.tags) tags.add(tag.toLowerCase());
    if (entry.country.trim()) countries.add(entry.country);
    if (entry.year !== null) years.add(entry.year);
  }
  for (const tag of [...tags].sort()) add({ kind: 'tag', value: tag });
  for (const country of [...countries].sort()) add({ kind: 'country', value: country });

  if (years.size) add({ kind: 'year-known' });
  for (const boundary of [1970, 1980, 1990, 2000, 2010, 2020]) {
    add({ kind: 'year-before', value: boundary });
    add({ kind: 'year-after', value: boundary });
  }
  for (const decade of [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]) {
    if ([...years].some((year) => Math.floor(year / 10) * 10 === decade)) add({ kind: 'year-decade', value: decade });
  }
  if (entries.length <= 40) {
    for (const year of years) add({ kind: 'year-exact', value: year });
  }

  return [...predicates.values()].map(questionFromPredicate);
}
