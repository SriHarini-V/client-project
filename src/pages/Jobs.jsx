import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import JobCard from '../components/JobCard'
import { jobs } from '../data/jobs'

export default function Jobs() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All roles')
  const filtered = useMemo(() => jobs.filter(job => {
    const matchesQuery = `${job.title} ${job.company} ${job.location}`.toLowerCase().includes(query.toLowerCase())
    return matchesQuery && (category === 'All roles' || job.category === category)
  }), [query, category])

  return <section className="page-section container">
    <div className="page-intro"><span className="section-kicker">FIND YOUR FIT</span><h1>Opportunities worth<br /><span>getting excited about.</span></h1><p>Explore a sample of roles from teams doing meaningful work.</p></div>
    <div className="listing-toolbar">
      <label className="listing-search"><Search size={18} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search title, company or location" /></label>
      <label className="filter-select"><SlidersHorizontal size={17} /><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter by category"><option>All roles</option><option>Engineering</option><option>Design</option><option>People</option><option>Data</option></select></label>
    </div>
    <div className="results-line"><strong>{filtered.length} opportunities</strong><span>Sample listings · UI preview</span></div>
    {filtered.length ? <div className="job-grid">{filtered.map(job => <JobCard key={job.id} job={job} />)}</div> : <div className="empty-state"><h3>No matching roles yet</h3><p>Try a different keyword or category.</p></div>}
  </section>
}