import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ENTRY_TYPES, type EntryType, type TechEntry } from '@techinator/shared';
import { motion } from 'framer-motion';
import Genie from '../components/Genie';
import { NeonButton, Panel, StatusMessage } from '../components/ui';
import { recordResult, submitEntry } from '../lib/api';
import { usePreferences } from '../lib/preferences';

interface StumpedProps {
  questions: number;
  /** The last rejected guess, if any, is what the API counts as a stump. */
  stumpedEntry?: TechEntry;
  onPlayAgain: () => void;
  onHome: () => void;
}

const typeLabels: Record<EntryType, string> = {
  person: 'Person',
  tool: 'Developer tool',
  language: 'Programming language',
  company: 'Company',
  product: 'Product',
  framework: 'Framework',
  os: 'Operating system',
};

export default function Stumped({ questions, stumpedEntry, onPlayAgain, onHome }: StumpedProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<EntryType>('person');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const recorded = useRef(false);
  const formId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { playSound, reducedMotion } = usePreferences();

  useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    if (stumpedEntry) {
      void recordResult({ entryId: stumpedEntry.id, entryName: stumpedEntry.name, outcome: 'stumped', questions }).catch(() => undefined);
    }
    playSound('wrong');
  }, [questions, stumpedEntry, playSound]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !note.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await submitEntry({ name: name.trim(), type, note: note.trim() });
      setSubmitted(true);
      playSound('correct');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send your suggestion. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <motion.section initial={reducedMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.4 }}>
        <p className="text-xs font-black uppercase tracking-[0.34em] text-violet">Outcome: stumped</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-6xl">You got me<span className="text-cyan">.</span></h1>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-300">After {questions} {questions === 1 ? 'question' : 'questions'}, your pick is still a mystery. Tell me what it was and I&apos;ll be sharper next time.</p>
        <div className="mt-8 flex max-w-sm items-center gap-4 rounded-2xl border border-violet/25 bg-violet/[0.05] p-4">
          <Genie mood="surprised" label="Circuit-turban robot genie looking surprised" className="w-24 shrink-0" decorative />
          <p className="text-sm text-slate-300">Every submission goes into a moderated review queue before it joins the catalog.</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <NeonButton variant="ghost" onClick={onPlayAgain} data-testid="stumped-play-again">Try another round</NeonButton>
          <NeonButton variant="ghost" onClick={onHome} data-testid="stumped-home">Back home</NeonButton>
        </div>
      </motion.section>

      <Panel className="p-6 sm:p-8">
        {submitted ? (
          <div role="status" data-testid="submission-success">
            <h2 className="text-2xl font-black text-white">Thank you — that&apos;s logged.</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">Your suggestion will be reviewed and may become part of a future game. No account needed.</p>
            <NeonButton className="mt-6" onClick={onPlayAgain} data-testid="submission-play-again">Play again</NeonButton>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5" data-testid="submit-entry-form">
            <div>
              <h2 className="text-2xl font-black text-white">What was it?</h2>
              <p className="mt-2 text-sm text-slate-400">Your answer helps the dataset grow. All fields are required.</p>
            </div>
            <div>
              <label htmlFor={`${formId}-name`} className="block text-sm font-bold text-slate-200">Tech name</label>
              <input id={`${formId}-name`} name="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required placeholder="e.g. Zig" className="mt-2 w-full rounded-xl border border-white/15 bg-ink/70 px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/50" data-testid="submission-name" />
            </div>
            <div>
              <label htmlFor={`${formId}-type`} className="block text-sm font-bold text-slate-200">Type</label>
              <select id={`${formId}-type`} name="type" value={type} onChange={(event) => setType(event.target.value as EntryType)} className="mt-2 w-full rounded-xl border border-white/15 bg-ink/70 px-4 py-3 text-sm text-white focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/50" data-testid="submission-type">
                {ENTRY_TYPES.map((value) => <option key={value} value={value}>{typeLabels[value]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`${formId}-note`} className="block text-sm font-bold text-slate-200">Why should it be in the game?</label>
              <textarea id={`${formId}-note`} name="note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} rows={4} required placeholder="A short, verifiable description." className="mt-2 w-full resize-y rounded-xl border border-white/15 bg-ink/70 px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/50" data-testid="submission-note" />
              <p className="mt-1 text-xs text-slate-500">{note.length}/500 characters</p>
            </div>
            {error && <StatusMessage tone="error" testId="submission-error">{error}</StatusMessage>}
            <NeonButton type="submit" disabled={submitting || !name.trim() || !note.trim()} data-testid="submit-entry">{submitting ? 'Sending…' : 'Send suggestion'}</NeonButton>
          </form>
        )}
      </Panel>
    </div>
  );
}
