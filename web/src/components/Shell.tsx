import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Route } from '../lib/routing';
import { routeToHash } from '../lib/routing';
import { usePreferences } from '../lib/preferences';

interface ShellProps {
  route: Route;
  children: ReactNode;
}

const navItems: Array<{ label: string; route: Route; testId: string }> = [
  { label: 'Play', route: { name: 'play' }, testId: 'nav-play' },
  { label: 'Leaderboard', route: { name: 'leaderboard' }, testId: 'nav-leaderboard' },
  { label: 'About', route: { name: 'about' }, testId: 'nav-about' },
];

export default function Shell({ route, children }: ShellProps) {
  const { soundEnabled, toggleSound, playSound, reducedMotion, toggleReducedMotion } = usePreferences();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    mainRef.current?.focus({ preventScroll: true });
  }, [route]);

  const link = (item: (typeof navItems)[number]) => {
    const active = route.name === item.route.name || (item.route.name === 'play' && route.name === 'challenge');
    return (
      <a
        key={item.label}
        href={routeToHash(item.route)}
        data-testid={item.testId}
        aria-current={active ? 'page' : undefined}
        onClick={() => playSound('click')}
        className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${active ? 'bg-cyan/10 text-cyan' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
      >
        {item.label}
      </a>
    );
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ink text-slate-100">
      <div className="circuit-backdrop pointer-events-none absolute inset-0" aria-hidden="true" />
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Skip to main content
      </a>

      <header className="relative z-20 border-b border-white/[0.06] bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#/" onClick={() => playSound('click')} className="group flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink" aria-label="Techinator home">
            <span className="brand-mark grid h-9 w-9 place-items-center rounded-xl border border-cyan/40 bg-cyan/10 text-sm font-black text-cyan shadow-[0_0_18px_rgba(98,244,255,0.18)]" aria-hidden="true">T</span>
            <span className="text-lg font-black tracking-tight text-white">Techinator<span className="text-violet">.</span></span>
          </a>

          <nav aria-label="Main navigation" className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
            {navItems.map(link)}
            <span className="mx-1 hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />
            <button
              type="button"
              data-testid="sound-toggle"
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on'}
              onClick={() => { toggleSound(); }}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-bold text-slate-300 transition-colors hover:border-cyan/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              Sound {soundEnabled ? 'on' : 'off'}
            </button>
            <button
              type="button"
              data-testid="motion-toggle"
              aria-pressed={reducedMotion}
              aria-label={reducedMotion ? 'Reduced motion on. Turn reduced motion off' : 'Reduced motion off. Turn reduced motion on'}
              onClick={toggleReducedMotion}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-bold text-slate-300 transition-colors hover:border-violet/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              Motion {reducedMotion ? 'on' : 'off'}
            </button>
          </nav>
        </div>
      </header>

      <main ref={mainRef} id="main-content" tabIndex={-1} className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={routeToHash(route)} initial={{ opacity: 0, y: reducedMotion ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.32, ease: 'easeOut' }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Techinator — an original, open-source tech guessing game. No mind reading, just math.</p>
          <div className="flex gap-4">
            <a href="#/about" className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan">About</a>
            <a href="#/leaderboard" className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan">Leaderboard</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
