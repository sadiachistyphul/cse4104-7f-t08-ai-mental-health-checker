import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'
import CrisisPanel from '../components/CrisisPanel'

const card = 'rounded-2xl bg-surface p-5 shadow-sm'
const button = 'cursor-pointer rounded-xl bg-primary px-4 py-2 text-white disabled:opacity-50'

export default function Assessment() {
  const [list, setList] = useState([])
  const [selected, setSelected] = useState('')
  const [detail, setDetail] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.get('/questionnaires')
      .then((res) => {
        const items = res.data.data.questionnaires
        setList(items)
        setSelected(items[0]?.id || '')
        if (!items.length) setError('No questionnaires are available.')
      })
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  useEffect(() => {
    api.get('/assessments')
      .then((res) => setHistory(res.data.data.assessments))
      .catch((err) => setError(getErrorMessage(err)))
  }, [result])

  useEffect(() => {
    if (!selected) return
    let ignore = false
    api.get(`/questionnaires/${selected}`)
      .then((res) => { if (!ignore) setDetail(res.data.data) })
      .catch((err) => { if (!ignore) setError(getErrorMessage(err)) })
    return () => { ignore = true }
  }, [selected])

  const reset = (id) => {
    setSelected(id)
    setAnswers({})
    setResult(null)
    setError('')
  }

  const ready = detail && detail.questionnaire.id === selected
  const answered = Object.keys(answers).length

  const submit = async (e) => {
    e.preventDefault()
    if (answered < detail.questions.length) {
      return setError(`Please answer all questions (${answered} of ${detail.questions.length} done).`)
    }
    setError('')
    setBusy(true)
    try {
      const res = await api.post('/assessments', {
        questionnaireId: selected,
        answers: detail.questions.map((q) => ({ questionId: q.id, value: answers[q.id] })),
      })
      setResult(res.data.data)
      window.scrollTo(0, 0)
    } catch (err) {
      setError(getErrorMessage(err))
    }
    setBusy(false)
  }

  return (
    <section className="max-w-3xl space-y-4">
      <h1 className="font-heading text-3xl text-primary">Self-Assessment</h1>

      <div className="flex flex-wrap gap-2">
        {list.map((q) => (
          <button key={q.id} type="button" disabled={busy} onClick={() => reset(q.id)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm ${q.id === selected ? 'bg-primary text-white' : 'bg-sage'}`}>
            {q.title}
          </button>
        ))}
      </div>

      {result ? (
        <>
          {result.crisis.triggered && <CrisisPanel crisis={result.crisis} />}
          <div className={card}>
            <p className="font-heading text-3xl text-primary">{result.assessment.totalScore} / {result.assessment.maxScore}</p>
            <p className="font-semibold">{result.result.label}</p>
            <p className="mt-2">{result.result.guidanceText}</p>
            {result.professionalHelp && <p className="mt-3 rounded-xl bg-peach p-3">{result.professionalHelp}</p>}
            <p className="mt-3 text-sm text-muted">{result.disclaimer} {result.limitations}</p>
            <button type="button" onClick={() => reset(selected)} className={`mt-4 ${button}`}>Take again</button>
          </div>
        </>
      ) : ready ? (
        <form onSubmit={submit} className={card}>
          <p className="text-sm text-muted">{detail.questionnaire.limitations}</p>
          <p className="mt-3 font-semibold">Over the last 2 weeks... ({answered}/{detail.questions.length})</p>
          {detail.questions.map((q) => (
            <fieldset key={q.id} className="mt-4 border-t border-sage pt-3">
              <legend className="sr-only">{q.text}</legend>
              <p aria-hidden="true">{q.orderNo}. {q.text}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                {detail.answerOptions.map((o) => (
                  <label key={o.value} className="flex items-center gap-1">
                    <input type="radio" name={q.id} checked={answers[q.id] === o.value}
                      onChange={() => setAnswers({ ...answers, [q.id]: o.value })} />
                    {o.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {error && <p role="alert" className="mt-4 rounded-xl bg-peach p-3 text-danger">{error}</p>}
          <button disabled={busy} className={`mt-4 ${button}`}>{busy ? 'Submitting...' : 'Submit assessment'}</button>
        </form>
      ) : (
        <p className="text-muted">{error || 'Loading...'}</p>
      )}

      <div className={card}>
        <h2 className="font-heading text-lg text-primary">History</h2>
        {history.length === 0 && <p className="text-sm text-muted">No assessments yet.</p>}
        {history.map((a) => (
          <p key={a.id} className="border-t border-sage py-2 text-sm">
            {new Date(a.takenAt).toLocaleDateString('en-GB')} - {a.questionnaire?.title}: {a.totalScore}/{a.questionnaire?.maxScore} ({a.label})
          </p>
        ))}
      </div>
    </section>
  )
}
