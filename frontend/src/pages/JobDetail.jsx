import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { request } from '../api'
import useSession from '../useSession'

export default function JobDetail() {
  const { id } = useParams()
  const session = useSession()
  const [job, setJob] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    request(`/jobs/${id}`).then(data => setJob(data.job)).catch(e => setMessage(e.message))
  }, [id])

  async function apply(event) {
    event.preventDefault()
    const form = event.currentTarget
    const file = form.resume.files[0]
    if (file.size > 5 * 1024 * 1024) return setMessage('Resume must be 5 MB or smaller.')
    try {
      const data = await request(`/applications/jobs/${id}/apply`, { method: 'POST', body: new FormData(form) })
      setMessage(data.message)
      form.reset()
    } catch (error) { setMessage(error.message) }
  }

  if (!job) return <section className="page-section container"><p>{message || 'Loading…'}</p></section>
  return <section className="page-section container">
    <Link to="/jobs">← Back to jobs</Link>
    <h2>{job.title}</h2>
    <p>{[job.company, job.location, job.job_type, job.salary].filter(Boolean).join(' · ')}</p>
    {/* The API sanitizes this HTML before sending it */}
    <div className="rich-text" dangerouslySetInnerHTML={{ __html: job.description }} />
    {session?.user.role === 'job_seeker' ? <form className="stack-form" onSubmit={apply}>
      <label>Resume (PDF, DOC or DOCX, up to 5 MB)<input type="file" name="resume" accept=".pdf,.doc,.docx" required /></label>
      <button className="button button-primary">Apply now</button>
    </form> : <p><Link to="/account">Log in as a job seeker</Link> to apply.</p>}
    {message && <p className="api-notice" role="status">{message}</p>}
  </section>
}
