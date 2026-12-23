import { MapPin, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function JobCard({ job }) {
  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className={`company-avatar ${job.tone}`}>{job.initials}</div>
      </div>
      <div className="job-meta"><span>{job.category}</span><span className="dot" />{job.posted}</div>
      <h3>{job.title}</h3>
      <p className="company-name">{job.company}</p>
      <p className="job-description">{job.description}</p>
      <div className="job-location"><MapPin size={15} />{job.location}</div>
      <div className="job-card-bottom">
        <div><strong>{job.salary}</strong><small>{job.type}</small></div>
        <Link className="round-arrow" to={job.live ? `/jobs/${job.id}` : '/jobs'} aria-label={`View ${job.title}`}><ArrowUpRight size={18} /></Link>
      </div>
    </article>
  )
}