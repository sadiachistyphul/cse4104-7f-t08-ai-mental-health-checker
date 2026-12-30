import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/useAuth'

function Field({ label, error, ...props }) {
  return (
    <label className="mt-4 block text-sm font-semibold">
      {label}
      <input {...props} className="mt-1 w-full rounded-xl border border-sage bg-white p-3 font-normal" />
      {error && <span className="mt-1 block font-normal text-danger">{error}</span>}
    </label>
  )
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '', consentAccepted: false })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    const to = user.role === 'admin' ? '/admin' : state?.from?.pathname || '/dashboard'
    return <Navigate to={to} replace />
  }

  const change = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const validate = () => {
    const found = {}
    const { name, email, password } = form
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = 'Enter a valid email address.'
    if (!password) found.password = 'Password is required.'
    if (isRegister) {
      if (name.trim().length < 2 || name.trim().length > 80) found.name = 'Name must be 2 to 80 characters.'
      if (password.length < 8 || password.length > 72 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        found.password = 'Use 8 to 72 characters with a letter and a number.'
      }
    }
    setErrors(found)
    return Object.keys(found).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return
    setLoading(true)
    try {
      if (isRegister) {
        await register(form)
        navigate('/login', { state: { message: 'Account created. Please log in.' } })
      } else {
        await login(form.email.trim(), form.password)
      }
    } catch (error) {
      setServerError(getErrorMessage(error))
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} noValidate className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-sm">
        <Link to="/" className="text-sm text-primary">AI Mental Health Checker</Link>
        <h1 className="mt-2 font-heading text-2xl text-primary">
          {isRegister ? 'Start with a little care.' : 'Good to see you.'}
        </h1>
        {state?.message && <p className="mt-3 rounded-xl bg-sage p-3 text-sm">{state.message}</p>}

        {isRegister && <Field label="Name" name="name" value={form.name} onChange={change} error={errors.name} autoComplete="name" />}
        <Field label="Email" name="email" type="email" value={form.email} onChange={change} error={errors.email} autoComplete="email" />
        <Field label="Password" name="password" type="password" value={form.password} onChange={change} error={errors.password} autoComplete={isRegister ? 'new-password' : 'current-password'} />

        {isRegister && (
          <div className="mt-4 rounded-xl bg-sage p-3 text-sm">
            <p>
              Results and AI summaries are not a medical diagnosis. Your name and email manage your account.
              Your mood, sleep, stress, answers and reflections are used to show patterns. Minimal text,
              without your name or email, may be sent to an AI service.
            </p>
            <label className="mt-2 flex gap-2 font-semibold">
              <input type="checkbox" name="consentAccepted" checked={form.consentAccepted} onChange={change} />
              I have read and agree to this notice.
            </label>
          </div>
        )}

        {serverError && <p role="alert" className="mt-4 rounded-xl bg-peach p-3 text-sm text-danger">{serverError}</p>}

        <button
          disabled={loading || (isRegister && !form.consentAccepted)}
          className="mt-5 w-full cursor-pointer rounded-xl bg-primary p-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}
        </button>

        <p className="mt-4 text-sm">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <Link to={isRegister ? '/login' : '/register'} className="font-semibold text-primary underline">
            {isRegister ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </main>
  )
}
