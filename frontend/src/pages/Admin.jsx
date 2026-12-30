import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'
import { useAuth } from '../context/useAuth'

const card = 'rounded-2xl bg-surface p-4 shadow-sm'
const input = 'mt-1 block w-full rounded-xl border border-sage bg-white p-2'
const link = 'mr-4 cursor-pointer text-primary underline'
const categories = ['breathing', 'journaling', 'sleep-routine', 'mindfulness', 'breaks', 'movement', 'social-support']

function useLoad(url) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let ignore = false
    api.get(url)
      .then((res) => { if (!ignore) setData(res.data.data) })
      .catch((err) => { if (!ignore) setError(getErrorMessage(err)) })
    return () => { ignore = true }
  }, [url, version])

  const act = async (request) => {
    setError('')
    try {
      await request()
      setVersion((v) => v + 1)
      return true
    } catch (err) {
      setError(getErrorMessage(err))
      return false
    }
  }
  return { data, error, act }
}

const Status = ({ data, error }) => (
  <>
    {error && <p role="alert" className="rounded-xl bg-peach p-3 text-danger">{error}</p>}
    {!data && !error && <p className="text-muted">Loading...</p>}
  </>
)

function Users() {
  const { user: me } = useAuth()
  const [page, setPage] = useState(1)
  const { data, error, act } = useLoad(`/admin/users?page=${page}`)

  const toggle = (u) => {
    const status = u.status === 'active' ? 'inactive' : 'active'
    if (window.confirm(`Set ${u.name} to ${status}?`)) act(() => api.patch(`/admin/users/${u._id}/status`, { status }))
  }

  return (
    <div className={card}>
      <Status data={data} error={error} />
      {data?.users.map((u) => (
        <div key={u._id} className="border-b border-sage py-2">
          <p className="break-all"><strong>{u.name}</strong> - {u.email} ({u.role}, {u.status})</p>
          {u._id !== me.id && (
            <button type="button" onClick={() => toggle(u)} className={link}>
              {u.status === 'active' ? 'Deactivate' : 'Activate'}
            </button>
          )}
        </div>
      ))}
      {page > 1 && <button type="button" onClick={() => setPage(page - 1)} className={link}>Previous</button>}
      {data && page * 20 < data.total && <button type="button" onClick={() => setPage(page + 1)} className={link}>Next</button>}
    </div>
  )
}

function Manager({ listUrl, adminUrl, dataKey, fields, blank }) {
  const { data, error, act } = useLoad(listUrl)
  const [form, setForm] = useState(blank)
  const [editId, setEditId] = useState(null)

  const reset = () => { setForm(blank); setEditId(null) }

  const submit = async (e) => {
    e.preventDefault()
    const body = { ...form }
    if ('tags' in body) body.tags = body.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
    const ok = await act(() => (editId ? api.put(`${adminUrl}/${editId}`, body) : api.post(adminUrl, body)))
    if (ok) reset()
  }

  const edit = (item) => {
    setEditId(item.id || item._id)
    setForm(Object.fromEntries(Object.keys(blank).map((k) => [k, k === 'tags' ? (item.tags || []).join(', ') : item[k] ?? blank[k]])))
    window.scrollTo(0, 0)
  }

  const remove = (id) => {
    if (window.confirm('Delete this item?')) act(() => api.delete(`${adminUrl}/${id}`))
  }

  return (
    <>
      <Status data={data} error={error} />
      <form onSubmit={submit} className={card}>
        {fields.map(([name, label, type]) => (
          <label key={name} className="mt-2 block font-semibold">
            {label}
            {type === 'select' ? (
              <select value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} className={input}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            ) : type === 'checkbox' ? (
              <input type="checkbox" checked={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.checked })} className="ml-2" />
            ) : (
              <input required={type === 'required'} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} className={input} />
            )}
          </label>
        ))}
        <button className="mt-3 cursor-pointer rounded-xl bg-primary px-4 py-2 text-white">{editId ? 'Update' : 'Add'}</button>
        {editId && <button type="button" onClick={reset} className="ml-3 cursor-pointer text-muted">Cancel</button>}
      </form>
      <div className={card}>
        {data?.[dataKey].map((item) => (
          <div key={item.id || item._id} className="border-b border-sage py-2">
            <p><strong>{item.title || item.name}</strong> - {item.category || item.phone}{item.isActive === false && ' (inactive)'}</p>
            <button type="button" onClick={() => edit(item)} className={link}>Edit</button>
            <button type="button" onClick={() => remove(item.id || item._id)} className="cursor-pointer text-danger underline">Delete</button>
          </div>
        ))}
      </div>
    </>
  )
}

function Logs() {
  const { data, error } = useLoad('/admin/logs')
  return (
    <div className={card}>
      <Status data={data} error={error} />
      {data?.logs.map((l) => (
        <p key={l.id} className="border-b border-sage py-2">
          {new Date(l.createdAt).toLocaleString('en-GB')} - {l.action} - {l.user?.name || 'unknown'}
        </p>
      ))}
    </div>
  )
}

const wellness = {
  listUrl: '/wellness-resources', adminUrl: '/admin/wellness-resources', dataKey: 'resources',
  fields: [['title', 'Title', 'required'], ['category', 'Category', 'select'], ['description', 'Description', 'required'],
    ['instructions', 'Instructions', 'required'], ['tags', 'Tags (comma separated)']],
  blank: { title: '', category: 'breathing', description: '', instructions: '', tags: '' },
}

const contacts = {
  listUrl: '/admin/crisis-contacts', adminUrl: '/admin/crisis-contacts', dataKey: 'contacts',
  fields: [['name', 'Name', 'required'], ['phone', 'Phone', 'required'], ['description', 'Description'], ['isActive', 'Active', 'checkbox']],
  blank: { name: '', phone: '', description: '', isActive: true },
}

export default function Admin() {
  const [tab, setTab] = useState('Users')
  const { data: stats, error } = useLoad('/admin/stats')

  return (
    <section className="max-w-4xl space-y-4 text-sm">
      <h1 className="font-heading text-3xl text-primary">Admin Panel</h1>
      <Status data={stats} error={error} />
      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[['Active users', stats.activeUsers], ['Assessments', stats.assessments], ['Mood entries', stats.moodEntries], ['Safety events', stats.safetyEvents]].map(([label, n]) => (
            <div key={label} className={card}><p className="text-muted">{label}</p><p className="font-heading text-2xl">{n}</p></div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {['Users', 'Wellness', 'Contacts', 'Logs'].map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`cursor-pointer rounded-full px-4 py-2 ${t === tab ? 'bg-primary text-white' : 'bg-sage'}`}>{t}</button>
        ))}
      </div>
      {tab === 'Users' && <Users />}
      {tab === 'Wellness' && <Manager key="w" {...wellness} />}
      {tab === 'Contacts' && <Manager key="c" {...contacts} />}
      {tab === 'Logs' && <Logs />}
    </section>
  )
}
