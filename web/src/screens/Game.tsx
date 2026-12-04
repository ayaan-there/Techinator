import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Answer, TechEntry } from '@techinator/shared';
import { motion } from 'framer-motion';
import Genie, { type GenieMood } from '../components/Genie';
import { Kbd, NeonButton, Panel, StatusMessage } from '../components/ui';
import { MAX_QUESTIONS, TechinatorEngine, type EngineView } from '../engine';
import { recordPlay } from '../lib/api';
import { entries } from '../lib/dataset';
import { findPack, packFilter } from '../lib/packs';
import { usePreferences, type SoundCue } from '../lib/preferences';
import Stumped from './Stumped';
import Win from './Win';

interface GameProps {
  packId?: string;
  challengeId?: string;
  onHome: () => void;
}

const answerOptions: Array<{ answer: Answer; label: string; keyHint: string; tone: string }> = [
  { answer: 'yes', label: 'Yes', keyHint: 'Y', tone: 'border-cyan/40 bg-cyan/10 text-cyan hover:bg-cyan/20' },
  { answer: 'probably', label: 'Probably', keyHint: 'P', tone: 'border-teal-400/35 bg-teal-400/10 text-teal-200 hover:bg-teal-400/20' },
  { answer: 'unknown', label: "Don't know", keyHint: 'D', tone: 'border-white/15 bg-white/[0.04] text-slate-200 hover:bg-white/10' },
  { answer: 'probably-not', label: 'Probably not', keyHint: 'B', tone: 'border-orange-400/35 bg-orange-400/10 text-orange-200 hover:bg-orange-400/20' },
  { answer: 'no', label: 'No', keyHint: 'N', tone: 'border-violet/40 bg-violet/10 text-violet hover:bg-violet/20' },
];

const keyToAnswer: Record<string, Answer> = {
  y: 'yes',
  p: 'probably',
  d: 'unknown',
  b: 'probably-not',
  n: 'no',
};

export default function Game({ packId, challengeId, onHome }: GameProps) {
  const { playSound, reducedMotion } = usePreferences();
  const pack = findPack(packId);
  const [feedback, setFeedback] = useState('');
  const [lastWrongGuess, setLastWrongGuess] = useState<TechEntry | null>(null);
  const [round, setRound] = useState(0);
  const recordedRound = useRef(-1);

  const engineResult = useMemo(() => {
    try {
      const engine = new TechinatorEngine(entries, {
        seed: challengeId ? `challenge:${challengeId}:${round}` : `session:${packId ?? 'all'}:${round}`,
        ...(pack ? { pack: packFilter(pack) } : {}),
      });
      return { engine, error: '' };
    } catch (error) {
      return { engine: null, error: error instanceof Error ? error.message : 'The game could not be started.' };
    }
  }, [packId, challengeId, pack, round]);

  const engine = engineResult.engine;
  const [viewState, setViewState] = useState<{ round: number; view: EngineView | null }>(() => ({
    round,
    view: engine?.getView() ?? null,
  }));
  const view = viewState.round === round ? viewState.view : engine?.getView() ?? null;
  const setView = (next: EngineView) => setViewState({ round, view: next });

  useEffect(() => {
    setViewState({ round, view: engine?.getView() ?? null });
    setFeedback('');
    setLastWrongGuess(null);
  }, [engine, round]);

  useEffect(() => {
    if (recordedRound.current === round) return;
    recordedRound.current = round;
    void recordPlay().catch(() => undefined);
  }, [round]);

  const restart = useCallback(() => setRound((current) => current + 1), []);

  const apply = useCallback((action: () => EngineView, cue?: SoundCue) => {
    if (!engine) return;
    setView(action());
    if (cue) playSound(cue);
  }, [engine, playSound]);

  const answerQuestion = useCallback((answer: Answer) => {
    if (view?.phase !== 'question') return;
    setFeedback('');
    apply(() => engine!.answer(answer), 'answer');
  }, [view, apply]);

  const resolveGuess = useCallback((correct: boolean) => {
    if (!view || view.phase !== 'guess' || !view.guess) return;
    if (!correct) {
      setLastWrongGuess(view.guess);
      setFeedback('Not quite. Back to the circuit board.');
    } else {
      setFeedback('');
    }
    apply(() => engine!.resolveGuess(correct), correct ? 'correct' : 'wrong');
  }, [view, apply]);

  const undo = useCallback(() => {
    if (!view?.canUndo) return;
    setFeedback('');
    setLastWrongGuess(null);
    apply(() => engine!.undo(), 'click');
  }, [view, apply]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const key = event.key.toLowerCase();
      if (!view) return;
      if (view.phase === 'question') {
        const answer = keyToAnswer[key];
        if (answer) {
          event.preventDefault();
          answerQuestion(answer);
        }
      } else if (view.phase === 'guess') {
        if (key === 'y') { event.preventDefault(); resolveGuess(true); }
        if (key === 'n') { event.preventDefault(); resolveGuess(false); }
      } else if (key === 'escape') {
        event.preventDefault();
        onHome();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, answerQuestion, resolveGuess, onHome]);

  if (!engine || !view || engineResult.error) {
    return (
      <Panel className="mx-auto max-w-2xl p-8 text-center" data-testid="game-error">
        <h1 className="text-3xl font-black text-white">The circuit is quiet.</h1>
        <p role="alert" className="mt-3 text-sm text-rose-200">{engineResult.error || 'The game is unavailable right now.'}</p>
        <NeonButton className="mt-6" onClick={onHome}>Back home</NeonButton>
      </Panel>
    );
  }

  const mood: GenieMood = view.phase === 'guess' ? 'surprised' : view.phase === 'won' ? 'smug' : view.phase === 'submission' ? 'surprised' : feedback ? 'surprised' : 'thinking';

  if (view.phase === 'won' && view.guess) {
    return <Win entry={view.guess} questions={view.questionsAsked} onPlayAgain={restart} onHome={onHome} />;
  }

  if (view.phase === 'submission') {
    return <Stumped questions={view.questionsAsked} {...(lastWrongGuess ? { stumpedEntry: lastWrongGuess } : {})} onPlayAgain={restart} onHome={onHome} />;
  }

  const progress = Math.min(view.questionsAsked, MAX_QUESTIONS);

  return (
    <div className="game-stage relative overflow-hidden rounded-[2rem] border border-cyan/15 px-4 py-5 sm:px-8 sm:py-8">
      <div className="game-stage-grid pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.34em] text-cyan">{pack ? pack.name : 'Full catalog'}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">{challengeId ? 'Challenge accepted' : 'Mind reading in progress'}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <NeonButton variant="ghost" onClick={undo} disabled={!view.canUndo} data-testid="undo-button" aria-label="Undo last answer">
            <span aria-hidden="true">↶</span> Undo
          </NeonButton>
          <NeonButton variant="ghost" onClick={onHome} data-testid="quit-button">Quit</NeonButton>
        </div>
      </div>

      {challengeId && (
        <p className="relative mt-4 rounded-xl border border-violet/30 bg-violet/[0.06] px-4 py-3 text-sm text-violet" data-testid="challenge-banner">A friend dared you to guess their pick. Keep it in your head — the genie will do the rest.</p>
      )}

      <div className="relative mt-6 grid gap-6 lg:grid-cols-[minmax(260px,0.82fr)_minmax(0,1.18fr)] lg:items-center lg:gap-10">
        <div className="flex flex-col items-center">
          <div className="relative w-full max-w-[330px]">
            <div className="absolute inset-x-10 top-20 h-52 rounded-full bg-cyan/20 blur-3xl" aria-hidden="true" />
            <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-cyan/30 bg-ink/90 px-5 py-2 text-[11px] font-black uppercase tracking-[0.22em] text-cyan shadow-[0_0_24px_rgba(98,244,255,0.18)] backdrop-blur">
              {view.phase === 'question' ? 'I am narrowing it down' : view.phase === 'guess' ? 'I think I have it' : 'Let me rethink'}
            </div>
            <motion.div key={mood} initial={reducedMotion ? false : { scale: 0.94, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 0.25 }} className="relative mt-7 w-full">
              <Genie mood={mood} className="w-full drop-shadow-[0_0_32px_rgba(98,244,255,0.2)]" />
            </motion.div>
          </div>
          <p className="mt-1 text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-500" data-testid="genie-mood">
            {mood === 'thinking' ? 'Processing clues…' : mood === 'surprised' ? 'Recalculating…' : 'Aha!'}
          </p>
          {feedback && <p role="status" className="mt-3 text-center text-sm text-violet">{feedback}</p>}
        </div>

        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-bold text-slate-300" data-testid="question-counter">Question {Math.min(view.questionNumber, MAX_QUESTIONS)} of {MAX_QUESTIONS}</span>
            <span className="text-slate-500">{progress} answered · {view.wrongGuesses} wrong {view.wrongGuesses === 1 ? 'guess' : 'guesses'}</span>
          </div>
          <div
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={MAX_QUESTIONS}
            aria-valuenow={progress}
            aria-valuetext={`${progress} of ${MAX_QUESTIONS} questions answered`}
            data-testid="progress-bar"
            className="mb-6 h-2.5 w-full overflow-hidden rounded-full border border-white/10 bg-white/[0.04]"
          >
            <motion.div className="h-full rounded-full bg-gradient-to-r from-cyan via-sky-300 to-violet shadow-[0_0_16px_rgba(98,244,255,0.45)]" initial={false} animate={{ width: `${Math.max(4, (progress / MAX_QUESTIONS) * 100)}%` }} transition={{ duration: reducedMotion ? 0 : 0.3 }} />
          </div>

          {view.phase === 'question' && view.question ? (
            <div className="question-bubble relative">
              <Panel className="p-6 sm:p-8" data-testid="question-panel">
                <p className="text-center text-[11px] font-black uppercase tracking-[0.32em] text-violet">Question {Math.min(view.questionNumber, MAX_QUESTIONS)}</p>
                <h2 aria-live="polite" className="mt-4 min-h-[96px] text-center text-2xl font-bold leading-snug text-white sm:text-3xl" data-testid="question-text">{view.question.text}</h2>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {answerOptions.map((option) => (
                    <button
                      key={option.answer}
                      type="button"
                      onClick={() => answerQuestion(option.answer)}
                      aria-label={option.label}
                      data-testid={`answer-${option.answer}`}
                      className={`answer-pill flex min-h-[62px] items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-black uppercase tracking-wide transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${option.tone}`}
                    >
                      <span>{option.label}</span>
                      <Kbd>{option.keyHint}</Kbd>
                    </button>
                  ))}
                </div>
                <p className="mt-6 text-center text-xs text-slate-500">Keyboard: <Kbd>Y</Kbd> yes · <Kbd>P</Kbd> probably · <Kbd>D</Kbd> don&apos;t know · <Kbd>B</Kbd> probably not · <Kbd>N</Kbd> no</p>
              </Panel>
            </div>
          ) : view.phase === 'guess' && view.guess ? (
            <div className="question-bubble relative">
              <Panel className="p-6 text-center sm:p-8" data-testid="guess-panel">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan">The genie&apos;s guess</p>
                <h2 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl" data-testid="guess-name">{view.guess.name}</h2>
                <p className="mt-2 text-sm text-slate-400">{view.guess.type} · {view.guess.country}</p>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-300">{view.guess.fact}</p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <NeonButton onClick={() => resolveGuess(true)} data-testid="guess-yes" aria-label="Yes, that is my pick">Yes, that&apos;s it</NeonButton>
                  <NeonButton variant="secondary" onClick={() => resolveGuess(false)} data-testid="guess-no" aria-label="No, that is not my pick">No, keep going</NeonButton>
                </div>
                <p className="mt-5 text-xs text-slate-500">Keyboard: <Kbd>Y</Kbd> yes · <Kbd>N</Kbd> no</p>
              </Panel>
            </div>
          ) : (
            <Panel className="p-6"><StatusMessage>Line dropped — start a new round.</StatusMessage></Panel>
          )}
        </div>
      </div>
    </div>
  );
}
