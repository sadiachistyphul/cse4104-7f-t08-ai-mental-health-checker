import { useEffect, useState } from 'react'
import axios from 'axios'

export default function App() {
  const [status, setStatus] = useState('Checking server...')

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/health`, { timeout: 5000 })
      .then((res) => setStatus(res.data.message))
      .catch(() => setStatus('Cannot reach the server.'))
  }, [])

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl p-8 text-center shadow-sm">
        <h1 className="font-heading text-2xl text-primary">
          AI Mental Health Checker
        </h1>
        <p className="mt-3 text-muted">{status}</p>
      </div>
    </main>
  )
}
