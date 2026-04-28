export default function BlendPanel({ canBlend, selectedIdeas, blendResult, blending, onBlend, onClear }) {
  return (
    <section className="rounded-3xl border border-violet-200 bg-linear-to-br from-violet-50 to-indigo-50 p-6 shadow-sm dark:border-violet-900/60 dark:from-slate-900 dark:to-violet-950/50">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-500 dark:text-violet-300">
            Blend Lab
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            Fuse two ideas into one weirder hybrid.
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Select exactly two idea cards, then let Claude combine their strongest traits.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onBlend}
            disabled={!canBlend || blending}
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {blending ? 'Blending...' : 'Blend Selected Ideas'}
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded-xl border border-violet-200 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:border-violet-300 hover:text-violet-900 dark:border-violet-900 dark:text-violet-200"
          >
            Clear Selection
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {selectedIdeas.map((idea) => (
          <div key={idea.name} className="rounded-2xl border border-white/80 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-950/70">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-400">Selected Idea</p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{idea.name}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{idea.tagline}</p>
          </div>
        ))}
        {selectedIdeas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-violet-200 p-5 text-sm text-slate-500 dark:border-violet-900 dark:text-slate-400 md:col-span-2">
            No ideas selected yet.
          </div>
        ) : null}
      </div>

      {blendResult ? (
        <div className="mt-6 rounded-2xl border border-violet-200 bg-white p-5 dark:border-violet-900 dark:bg-slate-950">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-400">Hybrid Result</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">{blendResult.name}</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{blendResult.tagline}</p>
          <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{blendResult.what}</p>
          <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">Why it works:</span> {blendResult.why}
          </p>
          <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">First step:</span> {blendResult.start}
          </p>
        </div>
      ) : null}
    </section>
  )
}
