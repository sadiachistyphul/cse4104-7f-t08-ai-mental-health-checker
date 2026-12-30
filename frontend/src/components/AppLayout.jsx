import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const links = [
  { to: '/dashboard', label: 'Dashboard', short: 'Home' },
  { to: '/assessment', label: 'Self-Assessment', short: 'Assess' },
  { to: '/mood', label: 'Mood Entry', short: 'Mood' },
  { to: '/ai', label: 'AI Insights', short: 'AI' },
  { to: '/wellness', label: 'Wellness' },
  { to: '/crisis', label: 'Crisis Support', short: 'Crisis' },
  { to: '/profile', label: 'Profile' },
]

const linkClass = ({ isActive }) =>
  `rounded-xl px-3 py-2 text-sm ${isActive ? 'bg-sage font-semibold text-primary' : 'text-ink'}`

export default function AppLayout() {
  const { user, logout } = useAuth()
  const items = user.role === 'admin'
    ? [...links, { to: '/admin', label: 'Admin Panel' }]
    : links

  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-56 shrink-0 flex-col gap-1 bg-surface p-4 md:flex">
        <p className="mb-4 font-heading text-lg text-primary">AI Mental Health Checker</p>
        {items.map((l) => (
          <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>
        ))}
        <button onClick={logout} className="mt-4 cursor-pointer px-3 py-2 text-left text-sm text-muted">
          Log out
        </button>
      </aside>

      <header className="flex flex-wrap items-center gap-3 bg-surface p-4 text-sm md:hidden">
        <p className="mr-auto font-heading text-primary">Mental Health Checker</p>
        <Link to="/wellness">Wellness</Link>
        <Link to="/profile">Profile</Link>
        {user.role === 'admin' && <Link to="/admin">Admin</Link>}
        <button onClick={logout} className="cursor-pointer text-muted">Log out</button>
      </header>

      <main className="min-w-0 flex-1 p-4 pb-24 md:p-8">
        <Outlet />
        <footer className="mt-8 rounded-xl bg-sage p-4 text-sm">
          Results are not a medical diagnosis. In an emergency, call 999.{' '}
          <Link to="/crisis" className="font-semibold text-primary underline">
            Find crisis support
          </Link>
        </footer>
      </main>

      <nav className="fixed inset-x-0 bottom-0 flex justify-around bg-surface p-2 shadow md:hidden">
        {items.filter((l) => l.short).map((l) => (
          <NavLink key={l.to} to={l.to} className={linkClass}>{l.short}</NavLink>
        ))}
      </nav>
    </div>
  )
}
