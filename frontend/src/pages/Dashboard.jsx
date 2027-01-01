import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../api/client'
import { useAuth } from '../context/useAuth'

const moods = ['', 'Rough', 'Low', 'Okay', 'Good', 'Great']
const date = (value) => new Date(value).toLocaleDateString('en-GB')

function Card({ title, to, action, children }) {
  return (
    <article className="rounded-2xl bg-surface p-5 shadow-sm">
      <h2 className="font-heading text-lg text-primary">{title}</h2>
      <div className="mt-2 text-sm">{children}</div>
      <Link to={to} className="mt-4 inline-block text-sm font-semibold text-primary underline">{action}</Link>
    </article>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/moods?limit=7'), api.get('/assessments')])
      .then(([m, a]) => setData({
        entries: m.data.data.entries,
        assessments: a.data.data.assessments,
      }))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  if (error) return <p role="alert" className="rounded-xl bg-peach p-4 text-danger">{error} Refresh to try again.</p>
  if (!data) return <p className="text-muted">Loading your dashboard...</p>

  const mood = data.entries[0]
  const last = data.assessments[0]

  return (
    <section>
      <h1 className="font-heading text-3xl text-primary">A little space for you, {user.name}.</h1>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card title="Latest mood" to="/mood" action="Add a check-in">
          {mood ? (
            <p>{moods[mood.moodLevel]} on {date(mood.entryDate)}. Stress {mood.stressLevel}/5, sleep {mood.sleepHours} h.</p>
          ) : <p className="text-muted">No mood entries yet.</p>}
        </Card>
        <Card title="Latest assessment" to="/assessment" action="Start self-assessment">
          {last ? (
            <p>{last.questionnaire?.title}: {last.totalScore}/{last.questionnaire?.maxScore} ({last.label}) on {date(last.takenAt)}.</p>
          ) : <p className="text-muted">No assessments yet.</p>}
        </Card>
        <Card title="AI reflection" to="/ai" action="View AI Insights">
          <p className="text-muted">Get a supportive summary of your check-ins.</p>
        </Card>
      </div>
    </section>
  )
}
