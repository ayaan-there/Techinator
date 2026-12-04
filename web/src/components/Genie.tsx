import { useId } from 'react';
import { motion } from 'framer-motion';
import { usePreferences } from '../lib/preferences';

export type GenieMood = 'idle' | 'thinking' | 'surprised' | 'smug';

interface GenieProps {
  mood?: GenieMood;
  className?: string;
  label?: string;
  decorative?: boolean;
}

const moodCopy: Record<GenieMood, string> = {
  idle: 'waiting patiently',
  thinking: 'thinking hard',
  surprised: 'surprised by your answer',
  smug: 'pleased with the guess',
};

/** Original circuit-turban robot genie. No external artwork or character references. */
export default function Genie({ mood = 'idle', className = '', label, decorative = false }: GenieProps) {
  const { reducedMotion } = usePreferences();
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (name: string) => `${rawId}-${name}`;
  const still = reducedMotion;

  const browY = mood === 'surprised' ? -7 : mood === 'smug' ? 3 : 0;
  const eyeHeight = mood === 'surprised' ? 19 : mood === 'thinking' ? 9 : mood === 'smug' ? 6 : 13;
  const eyeWidth = mood === 'surprised' ? 16 : mood === 'smug' ? 13 : 12;
  const pupilRadius = mood === 'surprised' ? 6 : mood === 'smug' ? 4 : 5;
  const pupilOffset = mood === 'thinking' ? 3 : 0;

  return (
    <motion.svg
      viewBox="0 0 320 320"
      className={`genie-svg ${className}`}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : label ?? `A friendly circuit-turban robot genie, ${moodCopy[mood]}`}
      focusable="false"
      initial={still ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={still ? { duration: 0 } : { duration: 0.6, ease: 'easeOut' }}
    >
      <defs>
        <radialGradient id={id('aura')} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#62f4ff" stopOpacity="0.26" />
          <stop offset="55%" stopColor="#ad7bff" stopOpacity="0.11" />
          <stop offset="100%" stopColor="#ad7bff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#253653" />
          <stop offset="52%" stopColor="#111a30" />
          <stop offset="100%" stopColor="#2a1b49" />
        </linearGradient>
        <linearGradient id={id('turban')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#33205b" />
          <stop offset="55%" stopColor="#5a2d8c" />
          <stop offset="100%" stopColor="#1c2d57" />
        </linearGradient>
        <linearGradient id={id('lamp')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1a2c49" />
          <stop offset="50%" stopColor="#34648c" />
          <stop offset="100%" stopColor="#1a2c49" />
        </linearGradient>
        <filter id={id('glow')} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <circle cx="160" cy="150" r="148" fill={`url(#${id('aura')})`} className={still ? '' : 'genie-aura'} />
      <circle cx="160" cy="150" r="122" fill="none" stroke="#62f4ff" strokeOpacity="0.11" strokeWidth="1" strokeDasharray="3 12" />

      <motion.g
        animate={still ? false : { y: [0, -8, 0] }}
        transition={still ? { duration: 0 } : { duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Turban with routed circuit traces */}
        <path d="M92 88 Q104 20 160 22 Q218 20 228 88 L214 100 Q198 58 160 56 Q122 58 106 100 Z" fill={`url(#${id('turban')})`} stroke="#ad7bff" strokeOpacity="0.7" strokeWidth="2" />
        <path d="M102 82 Q139 42 190 50 Q214 54 222 78" fill="none" stroke="#62f4ff" strokeOpacity="0.45" strokeWidth="2" />
        <path d="M110 94 Q146 60 196 66 Q212 70 218 86" fill="none" stroke="#ad7bff" strokeOpacity="0.55" strokeWidth="2" />
        <path className={still ? '' : 'genie-trace'} d="M96 84 L118 84 L126 72 L146 72 L154 58" fill="none" stroke="#62f4ff" strokeOpacity="0.75" strokeWidth="1.6" strokeDasharray="7 7" />
        <path className={still ? '' : 'genie-trace genie-trace-slow'} d="M224 82 L204 82 L196 68 L178 68 L170 54" fill="none" stroke="#c6a3ff" strokeOpacity="0.7" strokeWidth="1.6" strokeDasharray="6 8" />
        <circle cx="118" cy="84" r="3" fill="#62f4ff" />
        <circle cx="202" cy="82" r="3" fill="#c6a3ff" />
        <path d="M160 26 L166 38 L160 50 L154 38 Z" fill="#62f4ff" fillOpacity="0.85" filter={`url(#${id('glow')})`} />
        <path d="M160 22 L160 10" stroke="#62f4ff" strokeWidth="2" strokeLinecap="round" />
        <circle cx="160" cy="8" r="5" fill="#ad7bff" filter={`url(#${id('glow')})`} className={still ? '' : 'genie-beacon'} />

        {/* Head and face */}
        <circle cx="86" cy="124" r="16" fill={`url(#${id('metal')})`} stroke="#62f4ff" strokeOpacity="0.5" strokeWidth="2" />
        <circle cx="234" cy="124" r="16" fill={`url(#${id('metal')})`} stroke="#ad7bff" strokeOpacity="0.5" strokeWidth="2" />
        <circle cx="86" cy="124" r="7" fill="#62f4ff" fillOpacity="0.35" />
        <circle cx="234" cy="124" r="7" fill="#ad7bff" fillOpacity="0.4" />
        <rect x="96" y="60" width="128" height="118" rx="46" fill={`url(#${id('metal')})`} stroke="#62f4ff" strokeOpacity="0.55" strokeWidth="2.5" />
        <rect x="107" y="79" width="106" height="80" rx="34" fill="#070c18" stroke="#ad7bff" strokeOpacity="0.28" strokeWidth="1.5" />
        <path d="M112 94 H130 M190 94 H208" stroke="#62f4ff" strokeOpacity="0.2" strokeWidth="1.5" />

        {/* Brows react to mood */}
        <path d={mood === 'smug' ? 'M123 100 L149 106' : 'M123 104 L149 100'} stroke="#ad7bff" strokeWidth="3" strokeLinecap="round" transform={`translate(0 ${browY})`} opacity="0.9" />
        <path d={mood === 'smug' ? 'M171 106 L197 100' : 'M171 100 L197 104'} stroke="#ad7bff" strokeWidth="3" strokeLinecap="round" transform={`translate(0 ${browY})`} opacity="0.9" />

        {/* Eyes */}
        <motion.ellipse
          cx="136"
          cy="119"
          rx={eyeWidth}
          ry={eyeHeight}
          fill="#62f4ff"
          fillOpacity="0.16"
          stroke="#62f4ff"
          strokeOpacity="0.75"
          strokeWidth="2"
          animate={still ? false : { ry: mood === 'idle' ? [eyeHeight, eyeHeight, 2, eyeHeight, eyeHeight] : eyeHeight }}
          transition={still ? { duration: 0 } : { duration: 0.3, repeat: mood === 'idle' ? Infinity : 0, repeatDelay: 4.2, times: [0, 0.45, 0.5, 0.55, 1] }}
        />
        <motion.ellipse
          cx="184"
          cy="119"
          rx={eyeWidth}
          ry={eyeHeight}
          fill="#62f4ff"
          fillOpacity="0.16"
          stroke="#62f4ff"
          strokeOpacity="0.75"
          strokeWidth="2"
          animate={still ? false : { ry: mood === 'idle' ? [eyeHeight, eyeHeight, 2, eyeHeight, eyeHeight] : eyeHeight }}
          transition={still ? { duration: 0 } : { duration: 0.3, repeat: mood === 'idle' ? Infinity : 0, repeatDelay: 4.2, times: [0, 0.45, 0.5, 0.55, 1] }}
        />
        <motion.circle cx={136 + pupilOffset} cy={mood === 'smug' ? 122 : 119} r={pupilRadius} fill="#d7fbff" filter={`url(#${id('glow')})`} animate={still || mood !== 'thinking' ? false : { cx: [139, 132, 140] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.circle cx={184 + pupilOffset} cy={mood === 'smug' ? 122 : 119} r={pupilRadius} fill="#d7fbff" filter={`url(#${id('glow')})`} animate={still || mood !== 'thinking' ? false : { cx: [187, 180, 188] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} />
        <circle cx="119" cy="137" r="4" fill="#ad7bff" fillOpacity="0.45" />
        <circle cx="201" cy="137" r="4" fill="#ad7bff" fillOpacity="0.45" />

        {/* Mouth */}
        {mood === 'surprised' ? (
          <ellipse cx="160" cy="149" rx="7" ry="10" fill="#62f4ff" fillOpacity="0.75" filter={`url(#${id('glow')})`} />
        ) : (
          <path
            d={mood === 'smug' ? 'M143 147 Q162 160 179 141' : mood === 'thinking' ? 'M148 148 Q160 143 172 148' : 'M143 145 Q160 157 177 145'}
            fill="none"
            stroke="#62f4ff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {/* Torso: etched circuitry and core */}
        <path d="M110 202 Q160 176 210 202 L222 266 Q160 292 98 266 Z" fill={`url(#${id('metal')})`} stroke="#ad7bff" strokeOpacity="0.55" strokeWidth="2" />
        <path d="M110 204 Q160 228 210 204" fill="none" stroke="#62f4ff" strokeOpacity="0.45" strokeWidth="2" />
        <circle cx="160" cy="240" r="17" fill="#07101f" stroke="#62f4ff" strokeWidth="2" />
        <circle cx="160" cy="240" r="8" fill="#ad7bff" filter={`url(#${id('glow')})`} className={still ? '' : 'genie-core'} />
        <path d="M120 228 H140 L148 240 M200 228 H180 L172 240 M124 256 H143 M196 256 H177" fill="none" stroke="#62f4ff" strokeOpacity="0.45" strokeWidth="1.5" className={still ? '' : 'genie-trace'} strokeDasharray="5 6" />
        <circle cx="124" cy="228" r="2.5" fill="#62f4ff" />
        <circle cx="196" cy="228" r="2.5" fill="#62f4ff" />

        {mood === 'thinking' && (
          <motion.g animate={still ? false : { rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }} style={{ originX: '160px', originY: '38px' }}>
            <circle cx="160" cy="38" r="40" fill="none" stroke="#ad7bff" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="4 10" />
            <circle cx="200" cy="38" r="3.5" fill="#62f4ff" filter={`url(#${id('glow')})`} />
          </motion.g>
        )}
      </motion.g>

      {/* Lamp pedestal and smoke: the genie arrives from an original circuit-lamp */}
      <path className={still ? '' : 'genie-smoke'} d="M160 274 Q140 258 158 244 Q178 230 160 214" fill="none" stroke="#62f4ff" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" strokeDasharray="9 10" />
      <path className={still ? '' : 'genie-smoke genie-smoke-alt'} d="M178 274 Q196 260 180 246" fill="none" stroke="#ad7bff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" strokeDasharray="6 9" />
      <ellipse cx="160" cy="285" rx="78" ry="14" fill={`url(#${id('lamp')})`} stroke="#62f4ff" strokeOpacity="0.45" strokeWidth="2" />
      <path d="M92 285 Q160 307 228 285 L214 302 Q160 316 106 302 Z" fill={`url(#${id('lamp')})`} stroke="#ad7bff" strokeOpacity="0.4" strokeWidth="1.5" />
      <path d="M120 292 Q160 302 200 292" fill="none" stroke="#62f4ff" strokeOpacity="0.35" strokeWidth="1" />
    </motion.svg>
  );
}
