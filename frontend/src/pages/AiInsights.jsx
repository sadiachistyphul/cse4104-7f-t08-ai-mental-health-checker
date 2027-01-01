import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../api/client'
import CrisisPanel from '../components/CrisisPanel'

const card = 'rounded-2xl bg-surface p-5 shadow-sm'

export default function AiInsights() {
  const [days, setDays] = useState(7)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get('/ai/analysis')
      .then((res) => setHistory(res.data.data.analyses))
      .catch((err) => setError(getErrorMessage(err)))
  }, [result])

  const generate = async () => {
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const res = await api.post('/ai/analysis', { days }, { timeout: 30000 })
      setResult(res.data.data)
    } catch (err) {
      setError(getErrorMessage(err))
    }
    setBusy(false)
  }

  const a = result?.analysis

  return (
    <section className="max-w-3xl space-y-4">
      <h1 className="font-heading text-3xl text-primary">A gentler perspective</h1>
      <p className="text-sm text-muted">
        Your recent mood, stress, sleep, reflections and latest score are sent to Google Gemini, without your
        name or email. This is a student project: please do not write private or identifying details.
      </p>

      <div className={`${card} flex flex-wrap items-center gap-2`}>
        {[7, 30].map((d) => (
          <button key={d} type="button" disabled={busy} aria-pressed={days === d} onClick={() => setDays(d)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm ${days === d ? 'bg-primary text-white' : 'bg-sage'}`}>
            Last {d} days
          </button>
        ))}
        <button type="button" disabled={busy} onClick={generate}
          className="ml-auto cursor-pointer rounded-xl bg-primary px-4 py-2 text-white disabled:opacity-50">
          {busy ? 'Reflecting...' : 'Generate reflection'}
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl bg-peach p-3 text-danger">{error}</p>}
      {result?.crisis.triggered && <CrisisPanel crisis={result.crisis} />}

      {a && (
        <div className={card}>
          {a.usedFallback && (
            <p className="mb-3 rounded-xl bg-peach p-3 text-sm">The AI is unavailable right now, so this is a basic summary.</p>
          )}
          <h2 className="font-heading text-lg text-primary">What you shared</h2>
          <p className="mt-2">{a.summary}</p>
          {a.patterns.length > 0 && (
            <ul className="mt-3 list-disc pl-5 text-sm">{a.patterns.map((p) => <li key={p}>{p}</li>)}</ul>
          )}
          {a.suggestions.map((s) => (
            <div key={s.id} className="mt-3 rounded-xl bg-sage p-3 text-sm">
              <strong>{s.title}</strong><br />{s.description}
            </div>
          ))}
          <Link to="/wellness" className="mt-3 inline-block text-sm text-primary underline">View steps in Wellness</Link>
          <p className="mt-3 text-sm text-muted">{a.disclaimer}</p>
        </div>
      )}

      <div className={card}>
        <h2 className="font-heading text-lg text-primary">Past reflections</h2>
        {history.length === 0 && <p className="text-sm text-muted">No reflections yet.</p>}
        {history.map((h) => (
          <p key={h.id} className="border-t border-sage py-2 text-sm">
            <strong>{new Date(h.createdAt).toLocaleString('en-GB')}</strong> {h.usedFallback && '(basic)'}<br />{h.summary}
          </p>
        ))}
      </div>
    </section>
  )
}
