import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import type { NetworkMode, TechEntry } from '@techinator/shared';
import { motion } from 'framer-motion';
import Genie from '../components/Genie';
import { NeonButton, Panel, StatusMessage } from '../components/ui';
import { deleteNetworkProfile, getEntryStats, joinNetwork, recordResult } from '../lib/api';
import { usePreferences } from '../lib/preferences';
import { copyText, shareChallenge } from '../lib/share';

interface WinProps {
  entry: TechEntry;
  questions: number;
  onPlayAgain: () => void;
  onHome: () => void;
}

const modeLabels: Record<NetworkMode, string> = {
  networking: 'Open to networking',
  'open-to-work': 'Open to work',
  hiring: 'Hiring',
};

export default function Win({ entry, questions, onPlayAgain, onHome }: WinProps) {
  const { playSound, reducedMotion } = usePreferences();
  const [picks, setPicks] = useState<number | null>(null);
  const [statsFailed, setStatsFailed] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const [showJoin, setShowJoin] = useState(false);
  const [handle, setHandle] = useState('');
  const [role, setRole] = useState('');
  const [mode, setMode] = useState<NetworkMode>('networking');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteToken, setDeleteToken] = useState('');
  const [tokenCopied, setTokenCopied] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removed, setRemoved] = useState(false);
  const recorded = useRef<string | null>(null);
  const formId = useId().replace(/[^a-zA-Z0-9]/g, '');

  useEffect(() => {
    const key = `${entry.id}:win:${questions}`;
    if (recorded.current === key) return;
    recorded.current = key;
    void recordResult({ entryId: entry.id, entryName: entry.name, outcome: 'win', questions }).catch(() => undefined);
    playSound('correct');
  }, [entry.id, entry.name, questions, playSound]);

  useEffect(() => {
    let active = true;
    getEntryStats(entry.id)
      .then((stats) => { if (active) setPicks(Number.isFinite(stats.picks) ? stats.picks : null); })
      .catch(() => { if (active) { setPicks(null); setStatsFailed(true); } });
    return () => { active = false; };
  }, [entry.id]);

  const onShare = async () => {
    playSound('click');
    const result = await shareChallenge({ entryId: entry.id, entryName: entry.name, kind: 'result' });
    setShareStatus(result === 'copied' ? 'Challenge link copied to your clipboard.' : result === 'shared' ? 'Shared with your device.' : 'Copy failed. Use the link in your address bar instead.');
  };

  const onRemove = async () => {
    setRemoving(true);
    try {
      await deleteNetworkProfile(deleteToken);
      setRemoved(true);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not remove the profile. Please try again.');
    } finally {
      setRemoving(false);
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!handle.trim() || !role.trim() || !consent) return;
    setSubmitting(true);
    setFormError('');
    try {
      const response = await joinNetwork({
        entryId: entry.id,
        entryName: entry.name,
        handle: handle.trim(),
        role: role.trim(),
        mode,
        consent: true,
      });
      setDeleteToken(response.deleteToken);
      playSound('correct');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not join right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <motion.section initial={reducedMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.4 }}>
        <p className="text-xs font-black uppercase tracking-[0.34em] text-cyan">Reading complete</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-6xl">I read you<span className="text-violet">.</span></h1>
        <p className="mt-4 text-lg text-slate-300">Your tech pick was <strong className="text-cyan">{entry.name}</strong> — guessed in {questions} {questions === 1 ? 'question' : 'questions'}.</p>

        <Panel className="mt-8 p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-violet/40 bg-violet/10 px-3 py-1 text-xs font-black uppercase tracking-widest text-violet">{entry.type}</span>
            {entry.year !== null && <span className="text-sm text-slate-400">{entry.year}</span>}
            {entry.country && <span className="text-sm text-slate-400">· {entry.country}</span>}
          </div>
          <p className="mt-4 text-base leading-relaxed text-slate-200" data-testid="entry-fact">{entry.fact}</p>
          <div className="mt-5 flex flex-wrap gap-2">{entry.tags.slice(0, 6).map((tag) => <span key={tag} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[11px] text-slate-400">{tag}</span>)}</div>
        </Panel>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <NeonButton onClick={onPlayAgain} data-testid="play-again" aria-label="Play again">Play again</NeonButton>
          <NeonButton variant="ghost" onClick={onHome} data-testid="win-home">Back home</NeonButton>
          <NeonButton variant="secondary" onClick={onShare} data-testid="share-challenge">Copy challenge link</NeonButton>
        </div>
        <p role="status" className="mt-2 min-h-[1.25rem] text-sm text-cyan" data-testid="share-status">{shareStatus}</p>
      </motion.section>

      <div className="space-y-6">
        <Panel className="flex flex-col items-center gap-4 p-6 text-center">
          <Genie mood="smug" label="Circuit-turban robot genie looking pleased with the guess" className="w-56 sm:w-64" />
          <p className="text-sm font-bold text-white" data-testid="pick-count">
            {picks === null ? (statsFailed ? 'Pick count is unavailable right now.' : 'Checking the crowd…') : `${new Intl.NumberFormat('en-US').format(picks)} ${picks === 1 ? 'person' : 'people'} picked this too`}
          </p>
        </Panel>

        <Panel className="p-6">
          {!showJoin ? (
            <div>
              <h2 className="text-xl font-black text-white">Join the Tech Circle</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">Opt in to a public directory of people who share your pick. Your profile appears only after you consent, and you can delete it any time.</p>
              <button type="button" data-testid="show-join-form" onClick={() => { setShowJoin(true); playSound('click'); }} className="mt-4 rounded-lg border border-violet/50 bg-violet/10 px-4 py-2 text-sm font-bold text-violet hover:bg-violet/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan">I&apos;m interested</button>
            </div>
          ) : deleteToken ? (
            <div>
              <h2 className="text-xl font-black text-white">You&apos;re in.</h2>
              <p className="mt-2 text-sm text-slate-300">Your profile is live. Save this deletion token — it is shown once and lets you remove your profile later.</p>
              <code className="mt-4 block break-all rounded-xl border border-cyan/30 bg-cyan/[0.05] p-3 text-xs text-cyan" data-testid="delete-token">{deleteToken}</code>
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" data-testid="copy-delete-token" onClick={() => { void copyText(deleteToken).then(setTokenCopied); }} className="rounded-lg border border-cyan/40 px-4 py-2 text-sm font-bold text-cyan hover:bg-cyan/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan">Copy delete token</button>
                <button type="button" data-testid="remove-network-profile" disabled={removing || removed} onClick={onRemove} className="rounded-lg border border-rose-400/40 px-4 py-2 text-sm font-bold text-rose-200 hover:bg-rose-400/10 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan">{removed ? 'Profile removed' : removing ? 'Removing…' : 'Remove my profile'}</button>
              </div>
              {tokenCopied && <p role="status" className="mt-2 text-xs text-emerald-300">Token copied.</p>}
              {removed && <p role="status" className="mt-2 text-xs text-emerald-300" data-testid="profile-removed">Your profile has been removed.</p>}
              {formError && <StatusMessage tone="error" testId="join-error">{formError}</StatusMessage>}
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4" data-testid="join-form">
              <h2 className="text-xl font-black text-white">Join the Tech Circle</h2>
              <div>
                <label htmlFor={`${formId}-handle`} className="block text-sm font-bold text-slate-200">Handle</label>
                <input id={`${formId}-handle`} name="handle" value={handle} onChange={(event) => setHandle(event.target.value)} maxLength={120} required className="mt-2 w-full rounded-xl border border-white/15 bg-ink/70 px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/50" placeholder="@yourhandle" data-testid="join-handle" />
              </div>
              <div>
                <label htmlFor={`${formId}-role`} className="block text-sm font-bold text-slate-200">Role</label>
                <input id={`${formId}-role`} name="role" value={role} onChange={(event) => setRole(event.target.value)} maxLength={80} required className="mt-2 w-full rounded-xl border border-white/15 bg-ink/70 px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/50" placeholder="Frontend engineer" data-testid="join-role" />
              </div>
              <div>
                <label htmlFor={`${formId}-mode`} className="block text-sm font-bold text-slate-200">What brings you here?</label>
                <select id={`${formId}-mode`} name="mode" value={mode} onChange={(event) => setMode(event.target.value as NetworkMode)} className="mt-2 w-full rounded-xl border border-white/15 bg-ink/70 px-4 py-3 text-sm text-white focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/50" data-testid="join-mode">
                  {Object.entries(modeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <label className="flex items-start gap-3 text-sm text-slate-300">
                <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-4 w-4 rounded border-white/20 bg-ink accent-cyan" required data-testid="join-consent" />
                <span>I explicitly consent to my handle, role, and chosen mode being publicly listed on Techinator.</span>
              </label>
              {formError && <StatusMessage tone="error" testId="join-error">{formError}</StatusMessage>}
              <div className="flex flex-wrap gap-3">
                <NeonButton type="submit" disabled={submitting || !handle.trim() || !role.trim() || !consent} data-testid="join-submit">{submitting ? 'Joining…' : 'Join the circle'}</NeonButton>
                <button type="button" onClick={() => { setShowJoin(false); playSound('click'); }} className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan" data-testid="skip-join">No thanks</button>
              </div>
            </form>
          )}
        </Panel>
      </div>
    </div>
  );
}
