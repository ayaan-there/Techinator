import type { Answer, EntryType, TechEntry } from '@techinator/shared';

export const MAX_QUESTIONS = 20;
export const GUESS_THRESHOLD = 0.85;
export const MAX_WRONG_GUESSES = 3;
export const STATE_VERSION = 1 as const;

export const ANSWERS: readonly Answer[] = [
  'yes',
  'probably',
  'unknown',
  'probably-not',
  'no',
];

export type QuestionPredicate =
  | { kind: 'tag'; value: string }
  | { kind: 'type'; value: EntryType }
  | { kind: 'open-source'; value: boolean }
  | { kind: 'country'; value: string }
  | { kind: 'year-known' }
  | { kind: 'year-before'; value: number }
  | { kind: 'year-after'; value: number }
  | { kind: 'year-decade'; value: number }
  | { kind: 'year-exact'; value: number };

/** A serializable question. Its truth value can be evaluated without this module. */
export interface Question {
  id: string;
  text: string;
  predicate: QuestionPredicate;
}

export type PackMatch = 'any' | 'all';

export interface PackFilter {
  tags: string[];
  match?: PackMatch;
}

export interface NormalizedPackFilter {
  tags: string[];
  match: PackMatch;
}

export interface EngineOptions {
  /** Any stable string or number. The seed only breaks equal-information ties. */
  seed?: string | number;
  /** Include entries matching any tag (the default) or all tags. */
  pack?: PackFilter | readonly string[];
}

export interface EngineConfig {
  seed: string;
  pack: NormalizedPackFilter | null;
}

export interface QuestionAnswer {
  questionId: string;
  answer: Answer;
}

export type GamePhase = 'question' | 'guess' | 'won' | 'submission';

/** Everything except the undo stack; this is what each undo entry stores. */
export interface EngineSnapshot {
  version: typeof STATE_VERSION;
  config: EngineConfig;
  candidateIds: string[];
  weights: Record<string, number>;
  answers: QuestionAnswer[];
  excludedIds: string[];
  wrongGuesses: number;
  phase: GamePhase;
  questionId: string | null;
  guessId: string | null;
}

/** JSON-safe game state, including snapshots for answer/guess undo. */
export interface EngineState extends EngineSnapshot {
  history: EngineSnapshot[];
}

export interface RankedCandidate {
  entry: TechEntry;
  probability: number;
}

/** A convenient immutable view for React components. */
export interface EngineView {
  phase: GamePhase;
  question: Question | null;
  guess: TechEntry | null;
  questionsAsked: number;
  questionNumber: number;
  wrongGuesses: number;
  canUndo: boolean;
  rankedCandidates: RankedCandidate[];
}

export interface SimulationOptions {
  /** Probability of replacing a truthful answer with a seeded random answer. */
  noise?: number;
  seed?: string | number;
}

export interface SimulationResult {
  targetId: string;
  correct: boolean;
  phase: GamePhase;
  questionsAsked: number;
  wrongGuesses: number;
  askedQuestionIds: string[];
  guessedIds: string[];
}

export interface SimulationSummary {
  total: number;
  correct: number;
  accuracy: number;
  averageQuestions: number;
  maxQuestions: number;
  results: SimulationResult[];
}
