export default function App() {
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-6 text-white">
      <section className="max-w-xl text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-cyan">The tech mind reader</p>
        <h1 className="text-6xl font-black tracking-tight">Techinator</h1>
        <p className="my-6 text-lg text-slate-300">Think of a tech person or tool. I&apos;ll read your mind.</p>
        <button className="rounded-full bg-cyan px-8 py-3 font-bold text-ink transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan" type="button">
          Play
        </button>
      </section>
    </main>
  );
}
