import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const features = [
  ['Notice your patterns', 'Track mood, stress and sleep over time.'],
  ['Guided self-assessment', 'PHQ-9 and GAD-7 style checks with rule-based scoring.'],
  ['Supportive AI summaries', 'Kind, non-diagnostic reflections (coming soon).'],
  ['Safety first', 'Fixed crisis support messages, never written by AI.'],
]

export default function Landing() {
  const { user } = useAuth()
  const button = 'rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white'

  return (
    <main className="mx-auto max-w-5xl p-4 md:p-8">
      <header className="flex items-center justify-between gap-3">
        <p className="font-heading text-primary">AI Mental Health Checker</p>
        {user
          ? <Link to="/dashboard" className={button}>Dashboard</Link>
          : <Link to="/login" className={button}>Log in</Link>}
      </header>

      <section className="py-16">
        <h1 className="max-w-xl font-heading text-4xl md:text-5xl">
          A gentle place to notice how you really feel.
        </h1>
        <p className="mt-4 max-w-lg text-muted">
          Check in with your mood, stress and sleep, and take guided self-assessments.
        </p>
        {!user && <Link to="/register" className={`mt-6 inline-block ${button}`}>Create your space</Link>}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(([title, text]) => (
          <article key={title} className="rounded-2xl bg-surface p-5 shadow-sm">
            <h2 className="font-heading text-lg text-primary">{title}</h2>
            <p className="mt-2 text-sm text-muted">{text}</p>
          </article>
        ))}
      </section>

      <footer className="mt-8 rounded-xl bg-peach p-4 text-sm">
        This is not a medical diagnosis or advice. If you are in immediate danger,
        call 999 or reach out to someone you trust nearby.
      </footer>
    </main>
  )
}
