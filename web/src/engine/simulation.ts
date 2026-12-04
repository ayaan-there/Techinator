import type { Answer, TechEntry } from '@techinator/shared';
import { TechinatorEngine } from './engine';
import { evaluateQuestion } from './predicates';
import { createSeededRandom } from './random';
import { MAX_QUESTIONS, MAX_WRONG_GUESSES, type SimulationOptions, type SimulationResult, type SimulationSummary } from './types';

export function simulateEntry(entries: readonly TechEntry[], target: TechEntry, options: SimulationOptions = {}): SimulationResult {
  const random = createSeededRandom(`${options.seed ?? 'simulation'}:${target.id}`);
  const engine = new TechinatorEngine(entries, { seed: options.seed ?? 'simulation' });
  const guessedIds: string[] = [];
  let view = engine.getView();
  let guard = 0;

  while (view.phase !== 'won' && view.phase !== 'submission' && guard < 20) {
    guard += 1;
    if (view.phase === 'guess' && view.guess) {
      guessedIds.push(view.guess.id);
      view = engine.resolveGuess(view.guess.id === target.id);
      continue;
    }
    if (!view.question) break;
    const truthful: Answer = evaluateQuestion(target, view.question) ? 'yes' : 'no';
    let answer: Answer = truthful;
    if ((options.noise ?? 0) > 0 && random() < (options.noise ?? 0)) {
      const wrongAnswers = (['yes', 'probably', 'unknown', 'probably-not', 'no'] as Answer[]).filter((value) => value !== truthful);
      answer = wrongAnswers[Math.floor(random() * wrongAnswers.length)] ?? truthful;
    }
    view = engine.answer(answer);
  }

  return {
    targetId: target.id,
    correct: view.phase === 'won' && view.guess?.id === target.id,
    phase: view.phase,
    questionsAsked: view.questionsAsked,
    wrongGuesses: view.wrongGuesses,
    askedQuestionIds: engine.getState().answers.map((answer) => answer.questionId),
    guessedIds,
  };
}

function summarize(results: SimulationResult[]): SimulationSummary {
  const correct = results.filter((result) => result.correct && result.questionsAsked <= MAX_QUESTIONS && result.wrongGuesses < MAX_WRONG_GUESSES).length;
  return {
    total: results.length,
    correct,
    accuracy: results.length ? correct / results.length : 0,
    averageQuestions: results.length ? results.reduce((sum, result) => sum + result.questionsAsked, 0) / results.length : 0,
    maxQuestions: Math.max(0, ...results.map((result) => result.questionsAsked)),
    results,
  };
}

export function simulateDataset(
  entries: readonly TechEntry[],
  options: SimulationOptions = {},
  targets: readonly TechEntry[] = entries,
): SimulationSummary {
  return summarize(targets.map((entry) => simulateEntry(entries, entry, options)));
}

/** Test-friendly variant that yields to the event loop between targets. */
export async function simulateDatasetAsync(
  entries: readonly TechEntry[],
  options: SimulationOptions = {},
  targets: readonly TechEntry[] = entries,
): Promise<SimulationSummary> {
  const results: SimulationResult[] = [];
  for (const entry of targets) {
    results.push(simulateEntry(entries, entry, options));
    await new Promise<void>((resolve) => {
      if (typeof setImmediate === 'function') setImmediate(resolve);
      else setTimeout(resolve, 0);
    });
  }
  return summarize(results);
}
