import Genie from '../components/Genie';
import { Panel } from '../components/ui';

const sections = [
  {
    id: 'how-guessing-works',
    title: 'How the guess works',
    body: 'Every question splits the remaining catalog into branches. The engine picks the question with the highest information gain, then updates its probabilities from your answer. A guess happens once one candidate is overwhelmingly likely — or after twenty questions.',
  },
  {
    id: 'dataset-and-sources',
    title: 'Where the entries come from',
    body: 'The catalog is built from verified, source-backed public reference data and reviewed before release. Each entry carries a short factual hook so a reveal teaches you something, not just a name.',
  },
  {
    id: 'privacy',
    title: 'Privacy by default',
    body: 'Playing needs no account. Only anonymous totals are stored: plays, picks, and stumps. The Tech Circle directory is opt-in, requires explicit consent, and hands you a one-time deletion token when you join.',
  },
  {
    id: 'original-by-design',
    title: 'Original by design',
    body: 'The circuit-turban genie, copy, interface, and sound cues were made for this project. No third-party game artwork, characters, or branding are used.',
  },
];

export default function About() {
  return (
    <div className="mx-auto max-w-4xl">
      <section className="grid items-center gap-8 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.34em] text-cyan">About the project</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-6xl">A little math, a little magic<span className="text-violet">.</span></h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">Techinator is an open-source guessing game: you think of a tech icon, the genie asks questions, and probability does the rest. It is a friendly experiment in information theory wrapped in a robot in a circuit turban.</p>
        </div>
        <Genie mood="idle" label="Circuit-turban robot genie waving from the About page" className="mx-auto w-48" />
      </section>

      <section aria-labelledby="about-sections-heading" className="mt-12">
        <h2 id="about-sections-heading" className="sr-only">Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {sections.map((section) => (
            <Panel key={section.id} className="p-6">
              <h3 className="text-lg font-black text-white">{section.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{section.body}</p>
            </Panel>
          ))}
        </div>
      </section>

      <Panel className="mt-6 p-6">
        <h2 className="text-lg font-black text-white">Keyboard and motion</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">Answer with <kbd className="font-mono text-cyan">Y</kbd>, <kbd className="font-mono text-cyan">P</kbd>, <kbd className="font-mono text-cyan">D</kbd>, <kbd className="font-mono text-cyan">B</kbd>, and <kbd className="font-mono text-cyan">N</kbd>. Sound is off until you turn it on. Reduced motion follows your system preference and can be toggled in the header.</p>
      </Panel>
    </div>
  );
}
