import { useEffect, useState } from 'react'
import RichTextEditor from '../components/RichTextEditor'
import { API, request } from '../api'
import useSession from '../useSession'
import { Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, Users, ChartNoAxesCombined, CheckCircle2, Search } from 'lucide-react'

const EMPTY_JOB = { title: '', company: '', location: '', job_type: 'Full-time', salary: '', description: '' }
const STATUSES = ['pending', 'reviewed', 'shortlisted', 'rejected']

export default function Employer() {
  const session = useSession()
  const role = session?.user.role
  const canManage = role === 'employer' || role === 'admin'
  const [jobs, setJobs] = useState([])
  const [job, setJob] = useState(EMPTY_JOB)
  const [editorKey, setEditorKey] = useState(0)
  const [postMessage, setPostMessage] = useState('')
  const [jobId, setJobId] = useState('')
  const [status, setStatus] = useState('')
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const field = name => ({ value: job[name], onChange: e => setJob({ ...job, [name]: e.target.value }) })

  const loadJobs = () => request('/jobs/mine').then(data => setJobs(data.jobs)).catch(e => setMessage(e.message))

  useEffect(() => {
    setApplications([]); setJobId(''); setJobs([])
    if (canManage) loadJobs()
  }, [session])

  async function postJob(event) {
    event.preventDefault()
    try {
      await request('/jobs', { method: 'POST', body: job })
      setJob(EMPTY_JOB); setEditorKey(k => k + 1); setPostMessage('Job published.')
      loadJobs()
    } catch (error) { setPostMessage(error.message) }
  }

  async function loadApplications(event) {
    event.preventDefault()
    if (!jobId) return setMessage('Choose a job first.')
    setLoading(true)
    try {
      const data = await request(`/applications/jobs/${jobId}${status ? `?status=${status}` : ''}`)
      setApplications(data.applications)
      setMessage(`${data.applications.length} application(s) found.`)
    } catch (error) {
      setApplications([]); setMessage(error.message)
    } finally { setLoading(false) }
  }

  async function updateStatus(applicationId, nextStatus) {
    try {
      await request(`/applications/${applicationId}/status`, { method: 'PATCH', body: { status: nextStatus } })
      setApplications(current => current
        .map(item => item.id === applicationId ? { ...item, status: nextStatus } : item)
        .filter(item => !status || item.status === status))
      setMessage('Application status updated.')
    } catch (error) { setMessage(error.message) }
  }

  async function downloadResume(item) {
    try {
      const response = await fetch(`${API}/applications/${item.id}/resume`, { headers: { Authorization: `Bearer ${session.token}` } })
      if (!response.ok) throw new Error('Could not download the resume.')
      const name = response.headers.get('Content-Disposition')?.match(/filename="(.+?)"/)?.[1] || `resume-${item.id}`
      const link = document.createElement('a')
      link.href = URL.createObjectURL(await response.blob())
      link.download = name
      link.click()
      URL.revokeObjectURL(link.href)
    } catch (error) { setMessage(error.message) }
  }

  return <section className="employer-page">
    <div className="container employer-hero">
      <div className="employer-copy"><span className="section-kicker">FOR EMPLOYERS</span><h1>Meet the people<br /><span>who move you forward.</span></h1><p>Share your opportunity with a community of curious, motivated people ready to make an impact.</p><a className="button button-primary" href="#applications">Manage applications <ArrowRight size={17} /></a></div>
      <div className="employer-visual"><div className="visual-card visual-main"><div className="visual-icon"><BriefcaseBusiness /></div><span className="visual-label">YOUR NEXT GREAT HIRE</span><h3>Start with the<br />right connection.</h3><div className="visual-line" /><div className="visual-footer"><span>HireHub talent network</span><Users size={18} /></div></div><div className="floating-card"><ChartNoAxesCombined size={19} /><div><strong>Better connections</strong><small>Built around people</small></div><CheckCircle2 className="check-icon" size={18} /></div></div>
    </div>

    <section className="container application-panel" id="applications">
      <div className="application-heading"><div><span className="section-kicker">{role === 'admin' ? 'ADMIN' : 'EMPLOYER'} WORKSPACE</span><h2>Manage applications</h2><p>View applicants for a job and filter by application status.</p></div></div>
      {!canManage && <p className="api-notice"><Link to="/account">Log in as an employer or admin</Link> to use this workspace.</p>}
      {role === 'employer' && <form className="stack-form wide" onSubmit={postJob}>
        <h3>Post a job</h3>
        <label>Title<input required maxLength={150} {...field('title')} /></label>
        <label>Company<input required maxLength={150} {...field('company')} /></label>
        <label>Location<input maxLength={150} {...field('location')} /></label>
        <label>Job type<select {...field('job_type')}><option>Full-time</option><option>Part-time</option><option>Internship</option></select></label>
        <label>Salary<input maxLength={100} {...field('salary')} /></label>
        <span>Description</span>
        <RichTextEditor key={editorKey} onChange={description => setJob(current => ({ ...current, description }))} />
        <button className="button button-primary">Publish job</button>
        {postMessage && <p className="api-notice" role="status">{postMessage}</p>}
      </form>}
      {canManage && <form className="application-toolbar" onSubmit={loadApplications}>
        <label>Job<select value={jobId} onChange={e => { setJobId(e.target.value); setApplications([]) }}><option value="">Choose a job</option>{jobs.map(j => <option key={j.id} value={j.id}>#{j.id} {j.title} ({j.company})</option>)}</select></label>
        <label>Status filter<select value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.map(value => <option key={value} value={value}>{value.charAt(0).toUpperCase() + value.slice(1)}</option>)}</select></label>
        <button className="button button-primary application-search" type="submit" disabled={loading}><Search size={16} />{loading ? 'Loading…' : 'Filter applications'}</button>
      </form>}
      {message && <p className="api-notice" role="status">{message}</p>}
      <div className="application-table-wrap">
        <table className="application-table">
          <thead><tr><th>Applicant</th><th>Email</th><th>Applied</th><th>Status</th><th>Update status</th><th>Resume</th></tr></thead>
          <tbody>{applications.map(item => <tr key={item.id}>
            <td>{item.applicant_name || `Applicant #${item.applicant_id}`}</td>
            <td>{item.applicant_email || '—'}</td>
            <td>{item.applied_at ? new Date(item.applied_at).toLocaleDateString() : '—'}</td>
            <td><span className={`status-pill status-${item.status}`}>{item.status}</span></td>
            <td><select aria-label={`Update status for application ${item.id}`} value={item.status} onChange={e => updateStatus(item.id, e.target.value)}>{STATUSES.map(value => <option key={value} value={value}>{value}</option>)}</select></td>
            <td><button className="text-button" type="button" onClick={() => downloadResume(item)}>Download</button></td>
          </tr>)}
          {!applications.length && <tr><td colSpan="6" className="table-empty">No applications to show.</td></tr>}</tbody>
        </table>
      </div>
    </section>

    <div className="employer-bottom"><div className="container employer-bottom-inner"><div><strong>01</strong><span>Share your role</span></div><div><strong>02</strong><span>Discover candidates</span></div><div><strong>03</strong><span>Build your team</span></div></div></div>
    <div className="container back-link"><Link to="/jobs">Explore current opportunities instead <ArrowRight size={16} /></Link></div>
  </section>
}
