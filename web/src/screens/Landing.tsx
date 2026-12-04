import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Genie from '../components/Genie';
import { Panel } from '../components/ui';
import { getPlayCount } from '../lib/api';
import { usingFallbackDataset } from '../lib/dataset';
import { usePreferences } from '../lib/preferences';
import { PACKS, type GamePack } from '../lib/packs';
import { routeToHash } from '../lib/routing';

const accents: Record<GamePack['accent'], string> = {
  cyan: 'border-cyan/30 hover:border-cyan/70 text-cyan',
  violet: 'border-violet/30 hover:border-violet/70 text-violet',
  pink: 'border-pink-400/30 hover:border-pink-400/70 text-pink-300',
  blue: 'border-blue-400/30 hover:border-blue-400/70 text-blue-300',
  lime: 'border-lime-400/30 hover:border-lime-400/70 text-lime-300',
};

export default function Landing() {
  const [playCount, setPlayCount] = useState<number | null>(null);
  const [countFailed, setCountFailed] = useState(false);
  const { playSound, reducedMotion } = usePreferences();

  const loadCount = useCallback(() => {
    setCountFailed(false);
    getPlayCount()
      .then((result) => setPlayCount(Number.isFinite(result.plays) ? result.plays : null))
      .catch(() => { setPlayCount(null); setCountFailed(true); });
  }, []);

  useEffect(loadCount, [loadCount]);

  const packCard = (pack: GamePack, index: number) => (
    <motion.a
      key={pack.id}
      href={routeToHash({ name: 'play', packId: pack.id })}
      data-testid={`pack-${pack.id}`}
      onClick={() => playSound('click')}
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: reducedMotion ? 0 : 0.35, delay: reducedMotion ? 0 : index * 0.05 }}
      {...(reducedMotion ? {} : { whileHover: { y: -4 } })}
      className={`group neon-panel flex min-h-[184px] flex-col justify-between p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${accents[pack.accent]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl border border-current/30 bg-current/10 font-mono text-sm font-black" aria-hidden="true">{pack.monogram}</span>
        <span className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">Pack 0{index + 1}</span>
      </div>
      <div className="mt-6">
        <h3 className="text-lg font-black text-white">{pack.name}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-400">{pack.blurb}</p>
        <p className="mt-3 text-xs font-semibold text-current opacity-80">Start this pack <span aria-hidden="true">→</span></p>
      </div>
    </motion.a>
  );

  return (
    <div className="space-y-16 sm:space-y-20">
      <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="max-w-2xl">
          <p className="mb-4 flex items-center gap-2 text-xs font-black uppercase tracking-[0.34em] text-cyan">
            <span className="h-px w-8 bg-cyan/60" aria-hidden="true" />
            The tech mind reader
          </p>
          <h1 className="bg-gradient-to-r from-cyan via-white to-violet bg-clip-text text-5xl font-black tracking-[-0.05em] text-transparent sm:text-7xl">Techinator</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300 sm:text-xl">
            Think of a tech person, tool, or language. I&apos;ll ask a handful of questions and make a wildly educated guess.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => { playSound('click'); window.location.hash = '#/play'; }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan px-8 py-3.5 text-sm font-black tracking-wide text-ink shadow-[0_0_28px_rgba(98,244,255,0.25)] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink" data-testid="play-button" aria-label="Play">
              Play
              <span aria-hidden="true">→</span>
            </button>
            <a href="#/about" onClick={() => playSound('click')} className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-3.5 text-sm font-bold text-slate-200 transition-colors hover:border-violet/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink">How it works</a>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-full border border-cyan/20 bg-cyan/[0.06] px-4 py-2 font-semibold text-cyan" data-testid="play-count">
              {playCount === null ? (countFailed ? 'Live play count unavailable' : 'Loading play count…') : `${new Intl.NumberFormat('en-US').format(playCount)} plays and counting`}
            </span>
            <button type="button" onClick={loadCount} className="rounded-full px-2 py-2 text-xs font-semibold text-slate-400 underline decoration-dotted underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan" data-testid="refresh-play-count" aria-label="Refresh play count">Refresh count</button>
          </div>
          {usingFallbackDataset && (
            <p className="mt-3 text-xs text-slate-500" data-testid="dataset-note">A starter catalog is active while the full sourced dataset is generated.</p>
          )}
        </div>

        <div className="relative mx-auto flex w-full max-w-md items-center justify-center">
          <div className="absolute inset-8 rounded-full bg-cyan/10 blur-3xl" aria-hidden="true" />
          <div className="absolute inset-x-6 top-10 h-72 rounded-full border border-violet/20" aria-hidden="true" />
          <Genie mood="idle" className="relative w-full max-w-sm drop-shadow-[0_0_35px_rgba(98,244,255,0.22)]" />
          <p className="absolute bottom-0 right-2 rounded-lg border border-violet/30 bg-ink/80 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-violet backdrop-blur" data-testid="genie-status">Standing by</p>
        </div>
      </section>

      <section aria-labelledby="packs-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-violet">Choose your arena</p>
            <h2 id="packs-heading" className="mt-2 text-3xl font-black tracking-tight text-white">Themed packs</h2>
          </div>
          <p className="max-w-sm text-sm text-slate-400">Skip the pack and hit Play for the whole catalog.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{PACKS.map(packCard)}</div>
      </section>

      <section aria-labelledby="how-heading" className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan">The ritual</p>
          <h2 id="how-heading" className="mt-2 text-3xl font-black tracking-tight text-white">Three steps to a read</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">You keep the answer in your head. The genie narrows the possibilities with every clue.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { number: '01', title: 'Think', text: 'Pick any tech icon and hold it in mind.' },
            { number: '02', title: 'Answer', text: 'Respond to quick yes-or-no style questions.' },
            { number: '03', title: 'Reveal', text: 'Watch the genie guess — or stump it.' },
          ].map((step) => (
            <Panel key={step.number} className="p-5">
              <span className="font-mono text-xs font-black text-violet" aria-hidden="true">{step.number}</span>
              <h3 className="mt-3 text-base font-bold text-white">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">{step.text}</p>
            </Panel>
          ))}
        </div>
      </section>
    </div>
  );
}
