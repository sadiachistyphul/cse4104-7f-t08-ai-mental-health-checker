import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'

export default function Wellness() {
  const [items, setItems] = useState(null)
  const [category, setCategory] = useState('all')
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/wellness-resources')
      .then((res) => setItems(res.data.data.resources))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  if (error) return <p role="alert" className="rounded-xl bg-peach p-4 text-danger">{error}</p>
  if (!items) return <p className="text-muted">Loading suggestions...</p>

  const categories = ['all', ...new Set(items.map((r) => r.category))]
  const shown = category === 'all' ? items : items.filter((r) => r.category === category)

  return (
    <section>
      <h1 className="font-heading text-3xl text-primary">Small things that may help</h1>
      <p className="text-sm text-muted">General self-care ideas, not medical advice.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm ${c === category ? 'bg-primary text-white' : 'bg-sage'}`}>
            {c}
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="mt-4 text-muted">No suggestions yet.</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((r) => (
          <article key={r.id} className="rounded-2xl bg-surface p-5 shadow-sm">
            <span className="rounded-full bg-sage px-3 py-1 text-xs">{r.category}</span>
            <h2 className="mt-3 font-heading text-lg text-primary">{r.title}</h2>
            <p className="mt-2 text-sm">{r.description}</p>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-semibold text-primary">View steps</summary>
              <p className="mt-2">{r.instructions}</p>
            </details>
          </article>
        ))}
      </div>
    </section>
  )
}
