export default function CrisisPanel({ crisis }) {
  return (
    <div role="alert" className="rounded-2xl border-2 border-danger bg-peach p-5">
      <h2 className="font-heading text-xl text-danger">Please reach out now</h2>
      <p className="mt-2">{crisis.message}</p>
      <a href="tel:999" className="mt-3 inline-block rounded-xl bg-danger px-4 py-2 font-semibold text-white">Call 999</a>
      <ul className="mt-3 space-y-2 text-sm">
        {crisis.contacts?.map((c) => (
          <li key={c.name}><strong>{c.name}</strong>: {c.phone}<br />{c.description}</li>
        ))}
      </ul>
    </div>
  )
}
