import type { PackFilter } from '../engine';

export interface GamePack {
  id: string;
  name: string;
  blurb: string;
  tags: string[];
  detail: string;
  /** Short monogram used by the original pack artwork. */
  monogram: string;
  accent: 'cyan' | 'violet' | 'pink' | 'blue' | 'lime';
}

export const PACKS: readonly GamePack[] = [
  {
    id: 'indian-tech',
    name: 'Indian Tech',
    blurb: 'Builders, founders, and breakthroughs from India.',
    detail: 'From Bengaluru startups to open-source pioneers.',
    monogram: 'IN',
    accent: 'lime',
    tags: ['indian', 'indian-founded'],
  },
  {
    id: 'ai-pioneers',
    name: 'AI Pioneers',
    blurb: 'The minds and machines behind artificial intelligence.',
    detail: 'Researchers, models, and the labs that shaped AI.',
    monogram: 'AI',
    accent: 'violet',
    tags: ['ai', 'machine-learning', 'generative-ai', 'researcher'],
  },
  {
    id: 'programming-languages',
    name: 'Programming Languages',
    blurb: 'Every syntax, from the classics to the new guard.',
    detail: 'Guess the language behind the clues.',
    monogram: '{ }',
    accent: 'cyan',
    tags: ['programming-language', 'programming-languages', 'ml-language'],
  },
  {
    id: 'startup-founders',
    name: 'Startup Founders',
    blurb: 'The people who turned a big idea into a company.',
    detail: 'Founders, risk-takers, and company builders.',
    monogram: 'SF',
    accent: 'pink',
    tags: ['startup-founder', 'startup'],
  },
  {
    id: 'dev-tools',
    name: 'Dev Tools',
    blurb: 'The editors, systems, and utilities developers live in.',
    detail: 'Tabs, terminals, containers, and everything between.',
    monogram: '</>',
    accent: 'blue',
    tags: ['developer-tools', 'developer-experience'],
  },
] as const;

export function findPack(packId: string | undefined): GamePack | null {
  return PACKS.find((pack) => pack.id === packId) ?? null;
}

export function packFilter(pack: GamePack): PackFilter {
  return { tags: pack.tags, match: 'any' };
}
