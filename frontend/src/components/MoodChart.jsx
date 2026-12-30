import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function MoodChart({ entries }) {
  if (!entries || entries.length < 2) {
    return <p className="mb-4 text-sm text-muted">Add at least 2 entries to see your trend chart.</p>
  }

  const data = [...entries].reverse().map((m) => ({
    date: new Date(m.entryDate).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
    Mood: m.moodLevel,
    Stress: m.stressLevel,
    Sleep: m.sleepHours,
  }))

  return (
    <div className="mb-6 h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" fontSize={12} />
          <YAxis yAxisId="level" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} width={30} />
          <YAxis yAxisId="hours" orientation="right" domain={[0, 'auto']} width={30} />
          <Tooltip />
          <Legend />
          <Line yAxisId="level" dataKey="Mood" stroke="#3D5F4D" strokeWidth={2} />
          <Line yAxisId="level" dataKey="Stress" stroke="#A3473B" strokeWidth={2} />
          <Line yAxisId="hours" dataKey="Sleep" stroke="#6B786F" strokeDasharray="5 5" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
