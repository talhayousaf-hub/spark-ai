const LEVELS = [
  'Slightly Unusual',
  'Pretty Bold',
  'Totally Out There',
]

export default function UniquenessSlider({ value, onChange }) {
  const index = LEVELS.indexOf(value)

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-500 dark:text-amber-300">
            Uniqueness Slider
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
            How far should the ideas stretch?
          </h3>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-200">
          {value}
        </span>
      </div>
      <input
        type="range"
        min="0"
        max="2"
        step="1"
        value={Math.max(index, 0)}
        onChange={(event) => onChange(LEVELS[Number(event.target.value)])}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-amber-500 dark:bg-slate-700"
      />
      <div className="grid grid-cols-3 gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        {LEVELS.map((level, levelIndex) => (
          <span
            key={level}
            className={levelIndex === index ? 'text-amber-600 dark:text-amber-300' : ''}
          >
            {level}
          </span>
        ))}
      </div>
    </div>
  )
}
