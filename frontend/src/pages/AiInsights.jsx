import { Link } from 'react-router-dom'

export default function AiInsights() {
  return (
    <section className="max-w-3xl rounded-2xl bg-surface p-6 shadow-sm">
      <h1 className="font-heading text-3xl text-primary">AI Insights</h1>
      <p className="mt-3">
        AI reflections are not available yet. They are planned for the next development phase.
      </p>
      <p className="mt-2 text-sm text-muted">
        They will be supportive summaries, not a diagnosis or medical advice.
      </p>
      <Link to="/wellness" className="mt-4 inline-block font-semibold text-primary underline">
        Browse wellness suggestions
      </Link>
    </section>
  )
}
