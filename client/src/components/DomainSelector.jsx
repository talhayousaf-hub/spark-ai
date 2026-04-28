export default function DomainSelector({ options, value, onChange }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-500 dark:text-indigo-300">
          Domain Selector
        </p>
        <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">
          Pick the world you want Spark to explore.
        </h2>
      </div>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => {
          const active = option === value
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? 'border-indigo-500 bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300'
              }`}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}
