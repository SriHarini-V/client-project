import { MapPin, Bookmark, ArrowUpRight } from 'lucide-react'

export default function JobCard({ job }) {
  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className={`company-avatar ${job.tone}`}>{job.initials}</div>
        <button className="icon-button" type="button" aria-label={`Save ${job.title}`}><Bookmark size={18} /></button>
      </div>
      <div className="job-meta"><span>{job.category}</span><span className="dot" />{job.posted}</div>
      <h3>{job.title}</h3>
      <p className="company-name">{job.company}</p>
      <p className="job-description">{job.description}</p>
      <div className="job-location"><MapPin size={15} />{job.location}</div>
      <div className="job-card-bottom">
        <div><strong>{job.salary}</strong><small>{job.type}</small></div>
        <button className="round-arrow" type="button" aria-label="View job"><ArrowUpRight size={18} /></button>
      </div>
    </article>
  )
}