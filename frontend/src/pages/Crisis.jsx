import { useEffect, useState } from 'react'
import api from '../api/client'
import CrisisPanel from '../components/CrisisPanel'

const message =
  'If you are in immediate danger or thinking about harming yourself, call 999 now, ' +
  'or reach out to someone you trust and ask them to stay with you.'

export default function Crisis() {
  const [contacts, setContacts] = useState([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api.get('/crisis-contacts')
      .then((res) => setContacts(res.data.data.contacts))
      .catch(() => setFailed(true))
  }, [])

  return (
    <section className="max-w-3xl space-y-4">
      <h1 className="font-heading text-3xl text-primary">You are not alone</h1>
      <CrisisPanel crisis={{ message, contacts }} />
      {failed && <p className="text-sm text-muted">The contact list could not be loaded. You can still call 999.</p>}
      <p className="text-sm text-muted">This app is not an emergency service and cannot send help to you.</p>
    </section>
  )
}
