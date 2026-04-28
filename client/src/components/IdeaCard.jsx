function formatIdeaText(idea) {
  return `${idea.name}\n${idea.tagline}\n\nWhat it does\n${idea.what}\n\nWhy it's unique\n${idea.why}\n\nFirst step\n${idea.start}`
}

export default function IdeaCard({
  idea,
  selected,
  onToggleSelect,
  onSave,
  onCopy,
  saveDisabled = false,
  selectable = true,
  badge,
}) {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          {badge ? (
            <span className="inline-flex rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-200">
              {badge}
            </span>
          ) : null}
          <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">{idea.name}</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{idea.tagline}</p>
        </div>
        {selectable ? (
          <button
            type="button"
            onClick={onToggleSelect}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              selected
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-400 dark:hover:text-indigo-300'
            }`}
          >
            {selected ? 'Selected' : 'Select'}
          </button>
        ) : null}
      </div>

      <div className="mt-5 space-y-4 text-sm text-slate-600 dark:text-slate-300">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">What it does</p>
          <p className="mt-2 leading-6">{idea.what}</p>
        </section>
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Why it's unique</p>
          <p className="mt-2 leading-6">{idea.why}</p>
        </section>
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">First step</p>
          <p className="mt-2 leading-6">{idea.start}</p>
        </section>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onSave}
          disabled={saveDisabled}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Save Idea
        </button>
        <button
          type="button"
          onClick={() => onCopy(formatIdeaText(idea))}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
        >
          Copy to Clipboard
        </button>
      </div>
    </article>
  )
}
