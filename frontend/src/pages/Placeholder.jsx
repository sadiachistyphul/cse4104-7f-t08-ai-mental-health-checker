export default function Placeholder({ title }) {
  return (
    <section className="rounded-2xl bg-surface p-6 shadow-sm">
      <h1 className="font-heading text-2xl text-primary">{title}</h1>
      <p className="mt-2 text-muted">Coming soon.</p>
    </section>
  )
}
