import type { Answer, TechEntry } from '@techinator/shared';
import { evidenceProfile, type EvidenceProfile } from './predicates';
import { generateQuestions } from './questions';
import { hashString } from './random';
import {
  GUESS_THRESHOLD,
  MAX_QUESTIONS,
  MAX_WRONG_GUESSES,
  STATE_VERSION,
  type EngineConfig,
  type EngineOptions,
  type EngineSnapshot,
  type EngineState,
  type EngineView,
  type Question,
  type RankedCandidate,
} from './types';

interface SharedContext {
  entryList: readonly TechEntry[];
  candidateIndex: ReadonlyMap<string, number>;
  questions: readonly Question[];
  questionMap: ReadonlyMap<string, Question>;
  questionProfiles: ReadonlyMap<string, EvidenceProfile[]>;
  questionCounts: ReadonlyMap<string, Record<EvidenceProfile, number>>;
}

const contextCache = new WeakMap<readonly TechEntry[], SharedContext>();

const LIKELIHOODS: Record<EvidenceProfile, Record<Answer, number>> = {
  affirmative: { yes: 1, probably: 0.88, unknown: 1, 'probably-not': 0.32, no: 0.055 },
  negative: { yes: 0.045, probably: 0.3, unknown: 1, 'probably-not': 0.9, no: 1 },
  'tag-absent': { yes: 0.13, probably: 0.52, unknown: 1, 'probably-not': 0.92, no: 1 },
  missing: { yes: 0.62, probably: 0.78, unknown: 1, 'probably-not': 0.78, no: 0.62 },
};

function normalizePack(pack: EngineOptions['pack']): EngineConfig['pack'] {
  if (!pack) return null;
  if (Array.isArray(pack)) return { tags: [...pack], match: 'any' };
  const value = pack as Exclude<EngineOptions['pack'], readonly string[] | undefined>;
  return { tags: [...value.tags], match: value.match ?? 'any' };
}

function copySnapshot(state: EngineSnapshot): EngineSnapshot {
  return {
    ...state,
    config: { ...state.config, pack: state.config.pack ? { ...state.config.pack, tags: [...state.config.pack.tags] } : null },
    candidateIds: [...state.candidateIds],
    weights: { ...state.weights },
    answers: state.answers.map((answer) => ({ ...answer })),
    excludedIds: [...state.excludedIds],
  };
}

function sharedContext(entries: readonly TechEntry[]): SharedContext {
  const cached = contextCache.get(entries);
  if (cached) return cached;
  const entryList = [...entries];
  const questions = generateQuestions(entries);
  const questionProfiles = new Map(questions.map((question) => [
    question.id,
    entryList.map((entry) => evidenceProfile(entry, question)),
  ]));
  const questionCounts = new Map(questions.map((question) => {
    const counts = { affirmative: 0, negative: 0, 'tag-absent': 0, missing: 0 };
    for (const profile of questionProfiles.get(question.id) ?? []) counts[profile] += 1;
    return [question.id, counts];
  }));
  const context: SharedContext = {
    entryList,
    candidateIndex: new Map(entryList.map((entry, index) => [entry.id, index])),
    questions,
    questionMap: new Map(questions.map((question) => [question.id, question])),
    questionProfiles,
    questionCounts,
  };
  contextCache.set(entries, context);
  return context;
}

export class TechinatorEngine {
  private state: EngineState;
  private readonly entries: ReadonlyMap<string, TechEntry>;
  private readonly entryList: readonly TechEntry[];
  private readonly questions: readonly Question[];
  private readonly questionMap: ReadonlyMap<string, Question>;
  private readonly candidateIndex: ReadonlyMap<string, number>;
  private readonly questionProfiles: ReadonlyMap<string, EvidenceProfile[]>;
  private readonly questionCounts: ReadonlyMap<string, Record<EvidenceProfile, number>>;

  constructor(entries: readonly TechEntry[], options: EngineOptions = {}, restored?: EngineState) {
    if (!entries.length) throw new Error('The engine needs at least one entry.');
    this.entries = new Map(entries.map((entry) => [entry.id, entry]));
    if (this.entries.size !== entries.length) throw new Error('Entry ids must be unique.');
    const context = sharedContext(entries);
    this.entryList = context.entryList;
    this.candidateIndex = context.candidateIndex;
    this.questions = context.questions;
    this.questionMap = context.questionMap;
    this.questionProfiles = context.questionProfiles;
    this.questionCounts = context.questionCounts;
    if (restored) {
      if (restored.version !== STATE_VERSION) throw new Error('Unsupported saved-game version.');
      this.state = restored;
      return;
    }

    const pack = normalizePack(options.pack);
    const candidates = entries.filter((entry) => {
      if (!pack || !pack.tags.length) return true;
      const matches = pack.tags.map((tag) => entry.tags.includes(tag));
      return pack.match === 'all' ? matches.every(Boolean) : matches.some(Boolean);
    });
    if (!candidates.length) throw new Error('This pack has no matching entries.');
    const weights = Object.fromEntries(candidates.map((entry) => [entry.id, 1 / candidates.length]));
    this.state = {
      version: STATE_VERSION,
      config: { seed: String(options.seed ?? 'techinator'), pack },
      candidateIds: candidates.map((entry) => entry.id),
      weights,
      answers: [],
      excludedIds: [],
      wrongGuesses: 0,
      phase: 'question',
      questionId: null,
      guessId: null,
      history: [],
    };
    this.state.questionId = this.chooseNextQuestion();
    if (!this.state.questionId) this.makeGuess();
  }

  static restore(entries: readonly TechEntry[], state: EngineState) {
    return new TechinatorEngine(entries, {}, structuredClone(state));
  }

  getState(): EngineState {
    return structuredClone(this.state);
  }

  getView(): EngineView {
    const rankedCandidates = this.rankedCandidates();
    return {
      phase: this.state.phase,
      question: this.state.questionId ? this.questionMap.get(this.state.questionId) ?? null : null,
      guess: this.state.guessId ? this.entries.get(this.state.guessId) ?? null : null,
      questionsAsked: this.state.answers.length,
      questionNumber: Math.min(this.state.answers.length + 1, MAX_QUESTIONS),
      wrongGuesses: this.state.wrongGuesses,
      canUndo: this.state.history.length > 0,
      rankedCandidates,
    };
  }

  answer(answer: Answer): EngineView {
    if (this.state.phase !== 'question' || !this.state.questionId) throw new Error('There is no question to answer.');
    const question = this.questionMap.get(this.state.questionId);
    if (!question) throw new Error('Unknown current question.');
    this.pushHistory();
    for (const id of this.state.candidateIds) {
      if (this.state.excludedIds.includes(id)) continue;
      const entry = this.entries.get(id);
      if (!entry) continue;
      const profile = evidenceProfile(entry, question);
      this.state.weights[id] = (this.state.weights[id] ?? 0) * LIKELIHOODS[profile][answer];
    }
    this.state.answers.push({ questionId: question.id, answer });
    this.state.questionId = null;
    this.normalizeWeights();
    const top = this.rankedCandidates()[0];
    if ((top?.probability ?? 0) > GUESS_THRESHOLD || this.state.answers.length >= MAX_QUESTIONS) {
      this.makeGuess();
    } else {
      this.state.questionId = this.chooseNextQuestion();
      if (!this.state.questionId) this.makeGuess();
    }
    return this.getView();
  }

  resolveGuess(correct: boolean): EngineView {
    if (this.state.phase !== 'guess' || !this.state.guessId) throw new Error('There is no guess to resolve.');
    this.pushHistory();
    if (correct) {
      this.state.phase = 'won';
      this.state.questionId = null;
      return this.getView();
    }

    const excluded = this.state.guessId;
    this.state.excludedIds.push(excluded);
    this.state.weights[excluded] = 0;
    this.state.wrongGuesses += 1;
    this.state.guessId = null;
    if (this.state.wrongGuesses >= MAX_WRONG_GUESSES || !this.remainingIds().length) {
      this.state.phase = 'submission';
      return this.getView();
    }
    const top = this.rankedCandidates()[0];
    if (this.state.answers.length >= MAX_QUESTIONS || (top?.probability ?? 0) > GUESS_THRESHOLD) {
      this.makeGuess();
    } else {
      this.state.phase = 'question';
      this.state.questionId = this.chooseNextQuestion();
      if (!this.state.questionId) this.makeGuess();
    }
    return this.getView();
  }

  undo(): EngineView {
    const previous = this.state.history.pop();
    if (!previous) return this.getView();
    this.state = { ...previous, history: this.state.history };
    return this.getView();
  }

  private pushHistory() {
    const { history: previousHistory, ...snapshot } = this.state;
    void previousHistory;
    this.state.history.push(copySnapshot(snapshot));
    if (this.state.history.length > 30) this.state.history.shift();
  }

  private remainingIds() {
    return this.state.candidateIds.filter((id) => !this.state.excludedIds.includes(id));
  }

  private normalizeWeights(weights: Record<string, number> = this.state.weights) {
    const total = Object.values(weights).reduce((sum, weight) => sum + Math.max(0, weight), 0);
    if (total <= Number.EPSILON) {
      const remaining = this.remainingIds();
      for (const id of remaining) weights[id] = remaining.length ? 1 / remaining.length : 0;
      return;
    }
    for (const id of Object.keys(weights)) weights[id] = Math.max(0, weights[id] ?? 0) / total;
  }

  private rankedCandidates(): RankedCandidate[] {
    const weights = { ...this.state.weights };
    this.normalizeWeights(weights);
    return this.remainingIds()
      .map((id) => ({ entry: this.entries.get(id) as TechEntry, probability: weights[id] ?? 0 }))
      .filter((candidate) => Boolean(candidate.entry))
      .sort((a, b) => b.probability - a.probability || a.entry.name.localeCompare(b.entry.name));
  }

  private makeGuess() {
    const top = this.rankedCandidates()[0];
    if (!top) {
      this.state.phase = 'submission';
      this.state.guessId = null;
      return;
    }
    this.state.phase = 'guess';
    this.state.guessId = top.entry.id;
    this.state.questionId = null;
  }

  private chooseNextQuestion(): string | null {
    const asked = new Set(this.state.answers.map((answer) => answer.questionId));
    if (!this.remainingIds().length) return null;
    const ranked: Array<{ id: string; estimate: number }> = [];
    for (const question of this.questions) {
      if (asked.has(question.id)) continue;
      const estimate = this.informationGain(question);
      if (estimate > 0.000001) ranked.push({ id: question.id, estimate });
    }
    ranked.sort((a, b) => b.estimate - a.estimate || a.id.localeCompare(b.id));
    let best: { id: string; gain: number; tie: number } | null = null;
    for (const candidate of ranked.slice(0, 20)) {
      const gain = this.exactInformationGain(candidate.id);
      if (gain < 0.000001) continue;
      const tie = hashString(`${this.state.config.seed}:${candidate.id}`);
      if (!best || gain > best.gain + 0.00000001 || (Math.abs(gain - best.gain) < 0.00000001 && tie < best.tie)) {
        best = { id: candidate.id, gain, tie };
      }
    }
    if (best) return best.id;
    return this.questions.find((question) => !asked.has(question.id))?.id ?? null;
  }

  private exactInformationGain(questionId: string): number {
    const profiles = this.questionProfiles.get(questionId);
    if (!profiles) return 0;
    let total = 0;
    let totalLog = 0;
    let yesMass = 0;
    let noMass = 0;
    let yesLog = 0;
    let noLog = 0;
    for (const id of this.remainingIds()) {
      const index = this.candidateIndex.get(id);
      const weight = this.state.weights[id] ?? 0;
      if (index === undefined || weight <= 0) continue;
      const likelihood = LIKELIHOODS[profiles[index] ?? 'tag-absent'];
      const yes = weight * likelihood.yes;
      const no = weight * likelihood.no;
      total += weight;
      totalLog += weight * Math.log(weight);
      yesMass += yes;
      noMass += no;
      if (yes > 0) yesLog += yes * Math.log(yes);
      if (no > 0) noLog += no * Math.log(no);
    }
    if (total <= 0 || yesMass <= 0 || noMass <= 0) return 0;
    const currentEntropy = Math.log(total) - totalLog / total;
    const yesEntropy = Math.log(yesMass) - yesLog / yesMass;
    const noEntropy = Math.log(noMass) - noLog / noMass;
    return currentEntropy - (yesMass / total) * yesEntropy - (noMass / total) * noEntropy;
  }

  /**
   * Expected entropy reduction in nats, using precomputed evidence counts.
   * The exact answer likelihoods drive weight updates; this fast estimate
   * ranks questions without an O(candidates x questions) scan every turn.
   */
  private informationGain(question: Question): number {
    const candidateCount = this.remainingIds().length;
    if (candidateCount <= 1) return 0;
    // Uniform-prior information gain keeps a stable, discriminative question
    // order while the Bayesian weights themselves drive all likelihood updates.
    const currentEntropy = Math.log(candidateCount);
    const counts = this.questionCounts.get(question.id);
    if (!counts) return 0;
    let yesMass = 0;
    let noMass = 0;
    for (const profile of Object.keys(counts) as EvidenceProfile[]) {
      const count = counts[profile];
      // Selection assumes definite facts; answer updates keep the smoothed
      // likelihoods so uncertain human answers never destroy all weights.
      const likelihood = profile === 'tag-absent' ? { yes: 0, no: 1 } : LIKELIHOODS[profile];
      yesMass += count * likelihood.yes;
      noMass += count * likelihood.no;
    }
    if (yesMass <= 0 || noMass <= 0) return 0;
    const yesProbability = yesMass / candidateCount;
    const noProbability = noMass / candidateCount;
    return currentEntropy - yesProbability * Math.log(yesMass) - noProbability * Math.log(noMass);
  }
}
