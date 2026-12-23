import { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react'
import JobCard from '../components/JobCard'
import { jobs as sampleJobs } from '../data/jobs'

import { API } from '../api'
const PAGE_SIZE = 6

function presentJob(job) {
  const title = job.title || 'Untitled role'
  const company = job.company || 'Company'
  const category = /design/i.test(title) ? 'Design' : /data|analyst/i.test(title) ? 'Data' : /people|hr/i.test(title) ? 'People' : 'Engineering'
  const toneByCategory = { Engineering: 'violet', Design: 'orange', Data: 'pink', People: 'green' }
  return {
    ...job,
    live: true,
    title,
    company,
    location: job.location || 'Location not specified',
    type: job.job_type || job.type || 'Not specified',
    salary: job.salary || 'Salary not disclosed',
    description: new DOMParser().parseFromString((job.description || '').replace(/<\/(p|div|li)>|<br\s*\/?>/g, ' '), 'text/html').body.textContent.slice(0, 140),
    category,
    initials: company.charAt(0).toUpperCase(),
    tone: toneByCategory[category],
    posted: job.created_at ? new Date(job.created_at).toLocaleDateString() : 'Recently posted',
  }
}

export default function Jobs() {
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('search') || '')
  const [category, setCategory] = useState('All roles')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [apiAvailable, setApiAvailable] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    async function loadJobs() {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), search: query })
        const response = await fetch(`${API}/jobs?${params}`, { signal: controller.signal })
        if (!response.ok) throw new Error(`Jobs API returned ${response.status}`)
        const data = await response.json()
        if (!active) return
        setItems((data.jobs || []).map(presentJob))
        setTotal(Number(data.total || 0))
        setTotalPages(Math.max(1, Number(data.totalPages || 1)))
        setApiAvailable(true)
      } catch (err) {
        if (err.name === 'AbortError' || !active) return
        setApiAvailable(false)
        const local = sampleJobs.filter(job =>
          `${job.title} ${job.company} ${job.location}`.toLowerCase().includes(query.toLowerCase())
        )
        setItems(local)
        setTotal(local.length)
        setTotalPages(1)
        setError('Showing sample listings because the backend API is not reachable.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadJobs()
    return () => { active = false; controller.abort() }
  }, [page, query])

  const filtered = useMemo(() => items.filter(job =>
    category === 'All roles' || job.category === category
  ), [items, category])

  function changeQuery(value) {
    setQuery(value)
    setPage(1)
  }

  return <section className="page-section container">
    <div className="page-intro"><span className="section-kicker">FIND YOUR FIT</span><h1>Opportunities worth<br /><span>getting excited about.</span></h1><p>Explore opportunities from teams doing meaningful work.</p></div>
    <div className="listing-toolbar">
      <label className="listing-search"><Search size={18} /><input value={query} onChange={e => changeQuery(e.target.value)} placeholder="Search title, company or location" /></label>
      <label className="filter-select"><SlidersHorizontal size={17} /><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter by category"><option value="All roles">All roles (this page)</option><option>Engineering</option><option>Design</option><option>People</option><option>Data</option></select></label>
    </div>
    <div className="results-line"><strong>{total} opportunities</strong><span>{apiAvailable ? `Page ${page} of ${totalPages} · Live database results` : 'Local sample listings'}</span></div>
    {error && <p className="api-notice" role="status">{error}</p>}
    {loading ? <div className="empty-state"><p>Loading opportunities…</p></div> :
      filtered.length ? <div className="job-grid">{filtered.map(job => <JobCard key={job.id} job={job} />)}</div> :
      <div className="empty-state"><h3>No matching roles yet</h3><p>Try a different keyword or category.</p></div>}
    {apiAvailable && totalPages > 1 && <nav className="pagination" aria-label="Jobs pagination">
      <button type="button" className="pagination-button" disabled={page <= 1 || loading} onClick={() => setPage(p => p - 1)}><ChevronLeft size={17} /> Previous</button>
      <span>Page {page} / {totalPages}</span>
      <button type="button" className="pagination-button" disabled={page >= totalPages || loading} onClick={() => setPage(p => p + 1)}>Next <ChevronRight size={17} /></button>
    </nav>}
  </section>
}
