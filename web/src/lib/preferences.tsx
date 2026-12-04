import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type SoundCue = 'click' | 'answer' | 'reveal' | 'correct' | 'wrong';

interface Preferences {
  soundEnabled: boolean;
  toggleSound: () => void;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  playSound: (cue: SoundCue) => void;
}

const PreferencesContext = createContext<Preferences | null>(null);
const SOUND_KEY = 'techinator:sound-enabled';
const MOTION_KEY = 'techinator:reduced-motion';

function readStored(key: string): boolean | null {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? null : value === 'true';
  } catch {
    return null;
  }
}

function writeStored(key: string, value: boolean): void {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    /* Private browsing or blocked storage: preferences still work for this session. */
  }
}

let audioContext: AudioContext | null = null;

function tone(frequency: number, duration: number, type: OscillatorType, volume: number, delay = 0): void {
  if (!audioContext) return;
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
}

function cue(cueName: SoundCue): void {
  try {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      audioContext = new AudioContextClass();
    }
    if (audioContext.state === 'suspended') void audioContext.resume().catch(() => undefined);
    switch (cueName) {
      case 'click':
        tone(520, 0.07, 'sine', 0.035);
        break;
      case 'answer':
        tone(660, 0.09, 'triangle', 0.03);
        break;
      case 'reveal':
        tone(440, 0.12, 'sine', 0.03);
        tone(660, 0.16, 'sine', 0.025, 0.07);
        break;
      case 'correct':
        tone(523, 0.13, 'sine', 0.035);
        tone(659, 0.16, 'sine', 0.035, 0.09);
        tone(784, 0.24, 'sine', 0.03, 0.18);
        break;
      case 'wrong':
        tone(240, 0.18, 'triangle', 0.035);
        tone(190, 0.22, 'triangle', 0.025, 0.08);
        break;
    }
  } catch {
    /* Audio is decorative; a blocked context must never interrupt the game. */
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(() => readStored(SOUND_KEY) ?? false);
  const [motionOverride, setMotionOverride] = useState(() => readStored(MOTION_KEY));
  const [systemReduced, setSystemReduced] = useState(() => {
    if (typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const reducedMotion = motionOverride ?? systemReduced;

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setSystemReduced(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
    document.documentElement.style.scrollBehavior = reducedMotion ? 'auto' : '';
  }, [reducedMotion]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((current) => {
      const next = !current;
      writeStored(SOUND_KEY, next);
      return next;
    });
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setMotionOverride(!reducedMotion);
    writeStored(MOTION_KEY, !reducedMotion);
  }, [reducedMotion]);

  const playSound = useCallback((name: SoundCue) => {
    if (soundEnabled) cue(name);
  }, [soundEnabled]);

  const value = useMemo<Preferences>(() => ({
    soundEnabled,
    toggleSound,
    reducedMotion,
    toggleReducedMotion,
    playSound,
  }), [soundEnabled, toggleSound, reducedMotion, toggleReducedMotion, playSound]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): Preferences {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider.');
  return value;
}
