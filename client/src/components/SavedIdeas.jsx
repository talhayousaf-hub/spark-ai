export default function SavedIdeas({ ideas, onDelete, onExportTxt, onExportMd }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-500 dark:text-indigo-300">
            Saved Ideas
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
            Favorites ready to revisit or export.
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExportTxt}
            disabled={!ideas.length}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
          >
            Export .txt
          </button>
          <button
            type="button"
            onClick={onExportMd}
            disabled={!ideas.length}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            Export .md
          </button>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {ideas.length ? (
          ideas.map((idea) => (
            <article
              key={idea.id}
              className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{idea.name}</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{idea.tagline}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{idea.why}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(idea.id)}
                  className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 dark:border-rose-950 dark:text-rose-300 dark:hover:bg-rose-950/40"
                >
                  Remove
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Save an idea and it will show up here.
          </div>
        )}
      </div>
    </section>
  )
}
