import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { NeonButton, Panel, StatusMessage } from '../components/ui';
import { getStumps } from '../lib/api';
import { usePreferences } from '../lib/preferences';
import { routeToHash } from '../lib/routing';

interface StumpRow {
  entryId: string;
  entryName: string;
  stumps: number;
}

export default function Leaderboard() {
  const [rows, setRows] = useState<StumpRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { playSound, reducedMotion } = usePreferences();

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getStumps()
      .then((result) => setRows(Array.isArray(result.entries) ? result.entries : []))
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'The leaderboard is unavailable right now.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-black uppercase tracking-[0.34em] text-violet">Hall of stubborn picks</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-6xl">Stump leaderboard</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-300">The tech entries that fooled the genie most often. Aggregated anonymously from completed rounds.</p>

      <Panel className="mt-8 overflow-hidden p-0" data-testid="leaderboard-panel">
        {loading ? (
          <div className="space-y-3 p-6" aria-busy="true" data-testid="leaderboard-loading">
            {[0, 1, 2, 3].map((index) => <div key={index} className="h-12 animate-pulse rounded-lg bg-white/[0.04]" />)}
            <p className="sr-only">Loading leaderboard</p>
          </div>
        ) : error ? (
          <div className="space-y-4 p-6">
            <StatusMessage tone="error" testId="leaderboard-error">{error}</StatusMessage>
            <NeonButton variant="ghost" onClick={load} data-testid="leaderboard-retry">Try again</NeonButton>
          </div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-center" data-testid="leaderboard-empty">
            <p className="text-lg font-bold text-white">No stumps yet.</p>
            <p className="mt-2 text-sm text-slate-400">The genie has been reading everyone perfectly. Try to break that.</p>
            <a href="#/play" onClick={() => playSound('click')} className="mt-5 inline-flex rounded-xl bg-cyan px-6 py-3 text-sm font-black text-ink hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink">Play now</a>
          </div>
        ) : (
          <ol className="divide-y divide-white/[0.05]" data-testid="leaderboard-list">
            {rows.map((row, index) => (
              <motion.li
                key={row.entryId}
                initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.3, delay: reducedMotion ? 0 : index * 0.03 }}
                className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6"
              >
                <span className="w-8 font-mono text-sm font-black text-violet" aria-label={`Rank ${index + 1}`}>{String(index + 1).padStart(2, '0')}</span>
                <span className="min-w-0 flex-1 text-base font-bold text-white" data-testid={`leaderboard-name-${row.entryId}`}>{row.entryName}</span>
                <span className="rounded-full border border-cyan/25 bg-cyan/[0.06] px-3 py-1 text-xs font-bold text-cyan" data-testid={`leaderboard-stumps-${row.entryId}`}>{row.stumps} {row.stumps === 1 ? 'stump' : 'stumps'}</span>
                <a href={routeToHash({ name: 'challenge', id: row.entryId })} onClick={() => playSound('click')} className="rounded-lg px-2 py-1 text-xs font-bold text-slate-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan">Challenge</a>
              </motion.li>
            ))}
          </ol>
        )}
      </Panel>

      <p className="mt-4 text-xs text-slate-500">Counts come from anonymous aggregate results. No answer history is stored.</p>
    </div>
  );
}
