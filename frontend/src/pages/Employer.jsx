import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, Users, ChartNoAxesCombined, CheckCircle2, Search } from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const STATUSES = ['pending', 'reviewed', 'shortlisted', 'rejected']

export default function Employer() {
  const [token, setToken] = useState('')
  const [jobId, setJobId] = useState('')
  const [status, setStatus] = useState('')
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function loadApplications(event) {
    event.preventDefault()
    if (!token.trim() || !jobId.trim()) {
      setMessage('Enter your employer JWT token and one of your job IDs.')
      return
    }
    setLoading(true)
    setMessage('')
    try {
      const params = new URLSearchParams()
      if (status) params.set('status', status)
      const response = await fetch(`${API}/applications/jobs/${encodeURIComponent(jobId)}?${params}`, {
        headers: { Authorization: `Bearer ${token.trim()}` }
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`)
      setApplications(data.applications || [])
      setMessage(`${(data.applications || []).length} application(s) found.`)
    } catch (error) {
      setApplications([])
      setMessage(error.message || 'Could not load applications. Check the API and token.')
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(applicationId, nextStatus) {
    try {
      const response = await fetch(`${API}/applications/${applicationId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token.trim()}` },
        body: JSON.stringify({ status: nextStatus })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Status update failed.')
      setApplications(current => current.map(item => item.id === applicationId ? { ...item, status: nextStatus } : item))
      setMessage('Application status updated.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return <section className="employer-page">
    <div className="container employer-hero">
      <div className="employer-copy"><span className="section-kicker">FOR EMPLOYERS</span><h1>Meet the people<br /><span>who move you forward.</span></h1><p>Share your opportunity with a community of curious, motivated people ready to make an impact.</p><a className="button button-primary" href="#applications">Manage applications <ArrowRight size={17} /></a></div>
      <div className="employer-visual"><div className="visual-card visual-main"><div className="visual-icon"><BriefcaseBusiness /></div><span className="visual-label">YOUR NEXT GREAT HIRE</span><h3>Start with the<br />right connection.</h3><div className="visual-line" /><div className="visual-footer"><span>HireHub talent network</span><Users size={18} /></div></div><div className="floating-card"><ChartNoAxesCombined size={19} /><div><strong>Better connections</strong><small>Built around people</small></div><CheckCircle2 className="check-icon" size={18} /></div></div>
    </div>

    <section className="container application-panel" id="applications">
      <div className="application-heading"><div><span className="section-kicker">EMPLOYER WORKSPACE</span><h2>Manage applications</h2><p>View applicants for one of your jobs and filter by application status.</p></div></div>
      <form className="application-toolbar" onSubmit={loadApplications}>
        <label>Employer JWT token<input type="password" value={token} onChange={e => setToken(e.target.value)} placeholder="Paste token received after employer login" autoComplete="off" /></label>
        <label>Job ID<input type="number" min="1" value={jobId} onChange={e => setJobId(e.target.value)} placeholder="e.g. 1" /></label>
        <label>Status filter<select value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.map(value => <option key={value} value={value}>{value.charAt(0).toUpperCase() + value.slice(1)}</option>)}</select></label>
        <button className="button button-primary application-search" type="submit" disabled={loading}><Search size={16} />{loading ? 'Loading…' : 'Filter applications'}</button>
      </form>
      {message && <p className="api-notice" role="status">{message}</p>}
      <div className="application-table-wrap">
        <table className="application-table">
          <thead><tr><th>Applicant</th><th>Email</th><th>Applied</th><th>Status</th><th>Update status</th></tr></thead>
          <tbody>{applications.map(item => <tr key={item.id}>
            <td>{item.applicant_name || `Applicant #${item.applicant_id}`}</td>
            <td>{item.applicant_email || '—'}</td>
            <td>{item.applied_at ? new Date(item.applied_at).toLocaleDateString() : '—'}</td>
            <td><span className={`status-pill status-${item.status}`}>{item.status}</span></td>
            <td><select aria-label={`Update status for application ${item.id}`} value={item.status} onChange={e => updateStatus(item.id, e.target.value)}>{STATUSES.map(value => <option key={value} value={value}>{value}</option>)}</select></td>
          </tr>)}
          {!applications.length && <tr><td colSpan="5" className="table-empty">Enter your employer token and job ID, then load applications.</td></tr>}</tbody>
        </table>
      </div>
      <p className="application-help">Your token is used only in this page's requests; do not share it or commit it to GitHub. This page uses the employer-protected applications API.</p>
    </section>

    <div className="employer-bottom"><div className="container employer-bottom-inner"><div><strong>01</strong><span>Share your role</span></div><div><strong>02</strong><span>Discover candidates</span></div><div><strong>03</strong><span>Build your team</span></div></div></div>
    <div className="container back-link"><Link to="/jobs">Explore current opportunities instead <ArrowRight size={16} /></Link></div>
  </section>
}
