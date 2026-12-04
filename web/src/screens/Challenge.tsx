import { useState } from 'react';
import { motion } from 'framer-motion';
import Genie from '../components/Genie';
import { NeonButton, Panel } from '../components/ui';
import { usePreferences } from '../lib/preferences';
import Game from './Game';

export default function Challenge({ id, onHome }: { id: string; onHome: () => void }) {
  const [accepted, setAccepted] = useState(false);
  const { playSound, reducedMotion } = usePreferences();

  if (accepted) return <Game challengeId={id} onHome={onHome} />;

  return (
    <div className="mx-auto max-w-3xl">
      <motion.div initial={reducedMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.35 }}>
        <Panel className="overflow-hidden p-6 text-center sm:p-10">
          <Genie mood="surprised" label="Circuit-turban robot genie ready for a challenge" className="mx-auto w-52" />
          <p className="mt-4 text-xs font-black uppercase tracking-[0.34em] text-violet">Challenge link</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Someone dared you.</h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-300">A friend has a tech pick in mind and thinks the genie can&apos;t find it. Accept the challenge and answer a few questions. The pick stays secret until you guess it.</p>
          <p className="mt-4 font-mono text-xs text-slate-500" data-testid="challenge-id">Reference: {id}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <NeonButton onClick={() => { setAccepted(true); playSound('click'); }} data-testid="challenge-accept">Accept challenge</NeonButton>
            <NeonButton variant="ghost" onClick={onHome} data-testid="challenge-decline">Maybe later</NeonButton>
          </div>
        </Panel>
      </motion.div>
    </div>
  );
}
