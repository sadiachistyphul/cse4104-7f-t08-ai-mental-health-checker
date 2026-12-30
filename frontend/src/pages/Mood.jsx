import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'
import MoodChart from '../components/MoodChart'
import CrisisPanel from '../components/CrisisPanel'

const moods = ['Rough', 'Low', 'Okay', 'Good', 'Great']
const blank = { moodLevel: 3, stressLevel: 3, sleepHours: '7', reflectionText: '' }
const card = 'rounded-2xl bg-surface p-5 shadow-sm'

export default function Mood() {
  const [form, setForm] = useState(blank)
  const [editId, setEditId] = useState(null)
  const [entries, setEntries] = useState(null)
  const [crisis, setCrisis] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    api.get('/moods?limit=30')
      .then((res) => setEntries(res.data.data.entries))
      .catch((err) => setError(getErrorMessage(err)))
  }, [version])

  const reset = () => {
    setForm(blank)
    setEditId(null)
  }

  const run = async (action) => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await action()
      setVersion((v) => v + 1)
    } catch (err) {
      setError(getErrorMessage(err))
    }
    setBusy(false)
  }

  const submit = (e) => {
    e.preventDefault()
    const hours = Number(form.sleepHours)
    if (form.sleepHours === '' || hours < 0 || hours > 24) return setError('Sleep hours must be from 0 to 24.')
    run(async () => {
      const body = { ...form, sleepHours: hours }
      const res = editId ? await api.put(`/moods/${editId}`, body) : await api.post('/moods', body)
      setCrisis(res.data.data.crisis.triggered ? res.data.data.crisis : null)
      setMessage(res.data.message)
      reset()
      window.scrollTo(0, 0)
    })
  }

  const edit = (m) => {
    setEditId(m.id)
    setForm({ moodLevel: m.moodLevel, stressLevel: m.stressLevel, sleepHours: String(m.sleepHours), reflectionText: m.reflectionText || '' })
    window.scrollTo(0, 0)
  }

  const remove = (id) => {
    if (!window.confirm('Delete this entry?')) return
    run(async () => {
      await api.delete(`/moods/${id}`)
      if (id === editId) reset()
      setMessage('Mood entry deleted')
    })
  }

  return (
    <section className="max-w-3xl space-y-4">
      <h1 className="font-heading text-3xl text-primary">How are you, really?</h1>
      {crisis && <CrisisPanel crisis={crisis} />}
      {message && <p role="status" className="rounded-xl bg-sage p-3 text-sm">{message}</p>}
      {error && <p role="alert" className="rounded-xl bg-peach p-3 text-sm text-danger">{error}</p>}

      <form onSubmit={submit} className={card}>
        <p className="font-semibold">Mood</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {moods.map((label, i) => (
            <button key={label} type="button" aria-pressed={form.moodLevel === i + 1}
              onClick={() => setForm({ ...form, moodLevel: i + 1 })}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm ${form.moodLevel === i + 1 ? 'bg-primary text-white' : 'bg-sage'}`}>
              {label}
            </button>
          ))}
        </div>

        <label className="mt-4 block font-semibold">
          Stress: {form.stressLevel}/5
          <input type="range" min="1" max="5" value={form.stressLevel}
            onChange={(e) => setForm({ ...form, stressLevel: Number(e.target.value) })} className="block w-full" />
        </label>

        <label className="mt-4 block font-semibold">
          Sleep hours
          <input type="number" min="0" max="24" step="0.5" value={form.sleepHours}
            onChange={(e) => setForm({ ...form, sleepHours: e.target.value })}
            className="mt-1 block w-32 rounded-xl border border-sage bg-white p-2 font-normal" />
        </label>

        <label className="mt-4 block font-semibold">
          Reflection (optional)
          <textarea rows="3" maxLength="2000" value={form.reflectionText}
            onChange={(e) => setForm({ ...form, reflectionText: e.target.value })}
            className="mt-1 block w-full rounded-xl border border-sage bg-white p-3 font-normal" />
        </label>

        <button disabled={busy} className="mt-4 cursor-pointer rounded-xl bg-primary px-4 py-2 text-white disabled:opacity-50">
          {busy ? 'Saving...' : editId ? 'Update entry' : 'Save mood entry'}
        </button>
        {editId && <button type="button" onClick={reset} className="ml-3 cursor-pointer text-muted">Cancel</button>}
      </form>

      <div className={card}>
        <MoodChart entries={entries} />
        <h2 className="font-heading text-lg text-primary">Recent entries</h2>
        {!entries && <p className="text-sm text-muted">Loading...</p>}
        {entries?.length === 0 && <p className="text-sm text-muted">No mood entries yet.</p>}
        {entries?.map((m) => (
          <div key={m.id} className="border-t border-sage py-3 text-sm">
            <p><strong>{moods[m.moodLevel - 1]}</strong> - {new Date(m.entryDate).toLocaleDateString('en-GB')}, stress {m.stressLevel}/5, sleep {m.sleepHours} h</p>
            {m.reflectionText && <p className="mt-1 text-muted">{m.reflectionText}</p>}
            <button type="button" disabled={busy} onClick={() => edit(m)} className="mr-4 cursor-pointer text-primary underline">Edit</button>
            <button type="button" disabled={busy} onClick={() => remove(m.id)} className="cursor-pointer text-danger underline">Delete</button>
          </div>
        ))}
      </div>
    </section>
  )
}
