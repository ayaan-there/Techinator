export const ENTRY_TYPES = [
  'person',
  'tool',
  'language',
  'company',
  'product',
  'framework',
  'os',
] as const;

export type EntryType = (typeof ENTRY_TYPES)[number];
export type Answer = 'yes' | 'probably' | 'unknown' | 'probably-not' | 'no';
export type NetworkMode = 'open-to-work' | 'hiring' | 'networking';

export interface TechEntry {
  id: string;
  name: string;
  type: EntryType;
  aliases: string[];
  tags: string[];
  year: number | null;
  country: string;
  open_source: boolean | null;
  fact: string;
}

export interface ApiHealth {
  status: 'ok';
  service: 'techinator-api';
  timestamp: string;
}
