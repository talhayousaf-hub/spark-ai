import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import BlendPanel from './components/BlendPanel'
import DomainSelector from './components/DomainSelector'
import IdeaCard from './components/IdeaCard'
import SavedIdeas from './components/SavedIdeas'
import UniquenessSlider from './components/UniquenessSlider'

const DOMAINS = ['Art', 'Tech', 'Social Good', 'Education', 'Business', 'Wild Card']
const UNIQUENESS_LEVELS = ['Slightly Unusual', 'Pretty Bold', 'Totally Out There']
const HISTORY_KEY = 'spark-history'
const THEME_KEY = 'spark-theme'

function SparkLoader() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="animate-pulse space-y-4">
            <div className="h-4 w-24 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-7 w-2/3 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-full rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-5/6 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-full rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="h-4 w-4/5 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="mt-6 flex gap-3">
              <div className="h-10 w-28 rounded-xl bg-slate-200 dark:bg-slate-700" />
              <div className="h-10 w-36 rounded-xl bg-slate-200 dark:bg-slate-700" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function formatExport(ideas, type) {
  if (type === 'md') {
    return ideas
      .map(
        (idea, index) => `## ${index + 1}. ${idea.name}\n\n**${idea.tagline}**\n\n### What it does\n${idea.what}\n\n### Why it's unique\n${idea.why}\n\n### First step\n${idea.start}`,
      )
      .join('\n\n---\n\n')
  }

  return ideas
    .map(
      (idea, index) => `${index + 1}. ${idea.name}\n${idea.tagline}\n\nWhat it does:\n${idea.what}\n\nWhy it's unique:\n${idea.why}\n\nFirst step:\n${idea.start}`,
    )
    .join('\n\n==============================\n\n')
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export default function App() {
  const [domain, setDomain] = useState(DOMAINS[1])
  const [uniqueness, setUniqueness] = useState(UNIQUENESS_LEVELS[1])
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState([])
  const [selected, setSelected] = useState([])
  const [blendResult, setBlendResult] = useState(null)
  const [blending, setBlending] = useState(false)
  const [history, setHistory] = useState([])
  const [darkMode, setDarkMode] = useState(() => {
    const storedTheme = localStorage.getItem(THEME_KEY)
    if (storedTheme) {
      return storedTheme === 'dark'
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  const selectedIdeas = useMemo(
    () => ideas.filter((idea) => selected.includes(idea.name)),
    [ideas, selected],
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    const storedHistory = localStorage.getItem(HISTORY_KEY)
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory))
      } catch {
        localStorage.removeItem(HISTORY_KEY)
      }
    }
  }, [])

  useEffect(() => {
    fetchSavedIdeas()
  }, [])

  async function fetchSavedIdeas({ silent = false } = {}) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch('/api/saved')
        const data = await response.json()
        setSaved(Array.isArray(data) ? data : [])
        return
      } catch {
        if (attempt === 0) {
          await sleep(800)
          continue
        }

        if (!silent) {
          toast.error('Unable to load saved ideas right now.')
        }
      }
    }
  }

  function storeHistorySession(nextIdeas) {
    const entry = {
      id: Date.now(),
      domain,
      uniqueness,
      createdAt: new Date().toISOString(),
      ideas: nextIdeas,
    }

    const updatedHistory = [entry, ...history].slice(0, 5)
    setHistory(updatedHistory)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory))
  }

  async function handleGenerate() {
    setLoading(true)
    setBlendResult(null)
    setSelected([])

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, uniqueness }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate ideas.')
      }

      const nextIdeas = Array.isArray(data.ideas) ? data.ideas : []
      setIdeas(nextIdeas)
      storeHistorySession(nextIdeas)
      if (data.source === 'demo') {
        toast.success('Ideas generated in demo mode. Add an Anthropic key anytime for live Claude results.')
      } else {
        toast.success('Fresh project ideas are ready.')
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleBlend() {
    if (selectedIdeas.length !== 2) {
      toast.error('Select exactly two ideas to blend.')
      return
    }

    setBlending(true)
    try {
      const response = await fetch('/api/blend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ideaA: selectedIdeas[0],
          ideaB: selectedIdeas[1],
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to blend the selected ideas.')
      }

      setBlendResult(data.idea)
      if (data.source === 'demo') {
        toast.success('Hybrid idea created in demo mode.')
      } else {
        toast.success('Hybrid idea created.')
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBlending(false)
    }
  }

  function handleToggleSelect(name) {
    setSelected((current) => {
      if (current.includes(name)) {
        return current.filter((item) => item !== name)
      }
      if (current.length === 2) {
        return [...current.slice(1), name]
      }
      return [...current, name]
    })
  }

  async function handleSave(idea) {
    try {
      const response = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(idea),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save idea.')
      }
      await fetchSavedIdeas()
      toast.success(`Saved "${data.name}"`)
    } catch (error) {
      toast.error(error.message)
    }
  }

  async function handleDelete(id) {
    try {
      const response = await fetch(`/api/saved/${id}`, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error('Failed to remove idea.')
      }
      await fetchSavedIdeas()
      toast.success('Saved idea removed.')
    } catch (error) {
      toast.error(error.message)
    }
  }

  async function handleCopy(text) {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Idea copied to clipboard.')
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  function handleExport(type) {
    if (!saved.length) {
      toast.error('Save some ideas before exporting.')
      return
    }

    const content = formatExport(saved, type)
    const extension = type === 'md' ? 'md' : 'txt'
    const mimeType = type === 'md' ? 'text/markdown' : 'text/plain'
    downloadFile(content, `spark-saved-ideas.${extension}`, mimeType)
    toast.success(`Exported saved ideas as .${extension}`)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] border border-slate-200 bg-white px-6 py-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:border-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-300">
                Spark
              </div>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
                Unique AI project ideas with enough edge to actually feel new.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
                Choose a domain, push the novelty level, generate three AI-native concepts, and
                blend the best ones into something even stranger.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDarkMode((current) => !current)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300"
            >
              {darkMode ? 'Switch to Light' : 'Switch to Dark'}
            </button>
          </div>
        </header>

        <main className="mt-6 grid flex-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="space-y-6">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <DomainSelector options={DOMAINS} value={domain} onChange={setDomain} />
              <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <UniquenessSlider value={uniqueness} onChange={setUniqueness} />
                <div className="rounded-2xl border border-slate-200 bg-linear-to-br from-indigo-600 to-violet-600 p-5 text-white shadow-sm dark:border-slate-800">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-100">
                    Generate Ideas
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">Three directions, one click.</h2>
                  <p className="mt-3 text-sm leading-6 text-indigo-50">
                    Spark asks Claude for bold concepts where AI is part of the product engine,
                    not a surface-level add-on.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleGenerate}
                      disabled={loading}
                      className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading ? 'Generating...' : ideas.length ? 'Regenerate Ideas' : 'Generate Ideas'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIdeas([])
                        setBlendResult(null)
                        setSelected([])
                      }}
                      className="rounded-xl border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      Clear Results
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <BlendPanel
              canBlend={selectedIdeas.length === 2}
              selectedIdeas={selectedIdeas}
              blendResult={blendResult}
              blending={blending}
              onBlend={handleBlend}
              onClear={() => {
                setSelected([])
                setBlendResult(null)
              }}
            />

            <section>
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Results
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                    Generated idea cards
                  </h2>
                </div>
              </div>

              {loading ? (
                <SparkLoader />
              ) : ideas.length ? (
                <div className="grid gap-5 lg:grid-cols-3">
                  {ideas.map((idea, index) => (
                    <IdeaCard
                      key={`${idea.name}-${index}`}
                      idea={idea}
                      selected={selected.includes(idea.name)}
                      onToggleSelect={() => handleToggleSelect(idea.name)}
                      onSave={() => handleSave(idea)}
                      onCopy={handleCopy}
                      saveDisabled={saved.some((savedIdea) => savedIdea.name === idea.name)}
                      badge={`Idea ${index + 1}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                  No ideas yet. Pick a domain, choose a uniqueness level, and generate your first set.
                </div>
              )}
            </section>
          </section>

          <aside className="space-y-6">
            <SavedIdeas
              ideas={saved}
              onDelete={handleDelete}
              onExportTxt={() => handleExport('txt')}
              onExportMd={() => handleExport('md')}
            />

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-500 dark:text-amber-300">
                History
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-white">
                Last 5 generation sessions
              </h2>
              <div className="mt-6 space-y-4">
                {history.length ? (
                  history.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        setDomain(entry.domain)
                        setUniqueness(entry.uniqueness)
                        setIdeas(entry.ideas)
                        setBlendResult(null)
                        setSelected([])
                      }}
                      className="w-full rounded-2xl border border-slate-200 p-4 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:hover:border-indigo-500 dark:hover:bg-slate-800/80"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{entry.domain}</p>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {entry.uniqueness}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {new Date(entry.createdAt).toLocaleString()}
                      </p>
                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                        {entry.ideas?.[0]?.name || 'Untitled session'}
                      </p>
                    </button>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                    Generated sessions will appear here so you can restore them later.
                  </div>
                )}
              </div>
            </section>
          </aside>
        </main>
      </div>
    </div>
  )
}
