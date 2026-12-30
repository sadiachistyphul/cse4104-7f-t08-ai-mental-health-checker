import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'
import { useAuth } from '../context/useAuth'

const input = 'mt-2 block w-full rounded-xl border border-sage bg-white p-3'
const button = 'mt-3 cursor-pointer rounded-xl bg-primary px-4 py-2 text-white disabled:opacity-50'
const card = 'rounded-2xl bg-surface p-5 shadow-sm'

export default function Profile() {
  const { user, updateUser, logout } = useAuth()
  const [profile, setProfile] = useState(null)
  const [name, setName] = useState(user.name)
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
  const [deletePassword, setDeletePassword] = useState('')
  const [message, setMessage] = useState({ text: '', error: false })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get('/users/me')
      .then((res) => setProfile(res.data.data.user))
      .catch((err) => setMessage({ text: getErrorMessage(err), error: true }))
  }, [])

  const run = async (action) => {
    setBusy(true)
    setMessage({ text: '', error: false })
    try {
      await action()
    } catch (err) {
      setMessage({ text: getErrorMessage(err), error: true })
    }
    setBusy(false)
  }

  const saveName = (e) => {
    e.preventDefault()
    if (name.trim().length < 2) return setMessage({ text: 'Name must be at least 2 characters.', error: true })
    run(async () => {
      const res = await api.put('/users/me', { name: name.trim() })
      updateUser({ ...user, name: res.data.data.user.name })
      setMessage({ text: res.data.message, error: false })
    })
  }

  const savePassword = (e) => {
    e.preventDefault()
    const p = passwords.newPassword
    if (!passwords.currentPassword || p.length < 8 || !/[A-Za-z]/.test(p) || !/\d/.test(p)) {
      return setMessage({ text: 'Enter your current password, and a new one with 8+ characters, a letter and a number.', error: true })
    }
    run(async () => {
      const res = await api.put('/users/me/password', passwords)
      setPasswords({ currentPassword: '', newPassword: '' })
      setMessage({ text: res.data.message, error: false })
    })
  }

  const deleteAccount = (e) => {
    e.preventDefault()
    if (!deletePassword) return setMessage({ text: 'Enter your password to delete the account.', error: true })
    if (!window.confirm('Delete your account and all your data? This cannot be undone.')) return
    run(async () => {
      await api.delete('/users/me', { data: { password: deletePassword } })
      await logout()
    })
  }

  return (
    <section className="max-w-xl space-y-4">
      <h1 className="font-heading text-3xl text-primary">Your account</h1>
      {message.text && (
        <p role="alert" className={`rounded-xl p-3 text-sm ${message.error ? 'bg-peach text-danger' : 'bg-sage'}`}>{message.text}</p>
      )}

      <form onSubmit={saveName} className={card}>
        <h2 className="font-heading text-lg">Profile</h2>
        <p className="text-sm text-muted">{user.email}</p>
        {profile?.consentAt && <p className="text-sm text-muted">Consent given on {new Date(profile.consentAt).toLocaleDateString('en-GB')}</p>}
        <input aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
        <button disabled={busy} className={button}>Save name</button>
      </form>

      <form onSubmit={savePassword} className={card}>
        <h2 className="font-heading text-lg">Change password</h2>
        {[['currentPassword', 'Current password'], ['newPassword', 'New password']].map(([key, label]) => (
          <input key={key} type="password" aria-label={label} placeholder={label} value={passwords[key]}
            onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })} className={input} />
        ))}
        <button disabled={busy} className={button}>Update password</button>
      </form>

      <form onSubmit={deleteAccount} className={card}>
        <h2 className="font-heading text-lg text-danger">Delete account</h2>
        <input type="password" aria-label="Password to delete account" placeholder="Your password"
          value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} className={input} />
        <button disabled={busy} className="mt-3 cursor-pointer rounded-xl border border-danger px-4 py-2 text-danger">Delete my account</button>
      </form>
    </section>
  )
}
