import { Link } from 'react-router-dom'
import { ArrowRight, Search, MapPin, Building2, Users, Sparkles, ShieldCheck, Zap } from 'lucide-react'
import JobCard from '../components/JobCard'
import { jobs } from '../data/jobs'

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="eyebrow"><Sparkles size={14} /> YOUR NEXT CHAPTER STARTS HERE</div>
          <h1>Find work that<br /><span>moves you forward.</span></h1>
          <p className="hero-copy">Discover opportunities with teams building what’s next. Your skills deserve the right place to grow.</p>
          <form className="search-panel" onSubmit={(e) => e.preventDefault()}>
            <label><Search size={19} /><input aria-label="Job title or keyword" placeholder="Job title, skill or company" /></label>
            <span className="search-divider" />
            <label><MapPin size={19} /><input aria-label="Location" placeholder="City or remote" /></label>
            <Link className="button button-primary search-submit" to="/jobs">Search jobs <ArrowRight size={17} /></Link>
          </form>
          <div className="popular-searches"><span>Popular:</span><Link to="/jobs">Product design</Link><Link to="/jobs">Frontend</Link><Link to="/jobs">Remote</Link><Link to="/jobs">Internships</Link></div>
          <div className="hero-decoration decor-one" /><div className="hero-decoration decor-two" />
        </div>
      </section>

      <section className="stats-strip">
        <div className="stat"><strong>2,400+</strong><span>Open opportunities</span></div>
        <div className="stat"><strong>850+</strong><span>Growing companies</span></div>
        <div className="stat"><strong>12k+</strong><span>Career connections</span></div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div><span className="section-kicker">CURATED FOR YOU</span><h2>Explore featured roles</h2><p>A few places where great work is happening.</p></div>
          <Link to="/jobs" className="link-arrow">Explore all jobs <ArrowRight size={17} /></Link>
        </div>
        <div className="job-grid">{jobs.slice(0, 3).map(job => <JobCard key={job.id} job={job} />)}</div>
      </section>

      <section className="why-section">
        <div className="container why-inner">
          <div><span className="section-kicker">THE HIREHUB DIFFERENCE</span><h2>A better way to<br />find your next move.</h2><p className="muted-copy">Less noise, more meaningful opportunities. We make it easier to focus on work that fits your goals.</p></div>
          <div className="benefit-list">
            <div className="benefit"><span className="benefit-icon"><ShieldCheck /></span><div><h3>Thoughtful opportunities</h3><p>Explore roles from teams looking for people like you.</p></div></div>
            <div className="benefit"><span className="benefit-icon"><Zap /></span><div><h3>Simple job discovery</h3><p>Find relevant openings without the endless searching.</p></div></div>
            <div className="benefit"><span className="benefit-icon"><Users /></span><div><h3>People-first experience</h3><p>A clear, welcoming space for candidates and employers.</p></div></div>
          </div>
        </div>
      </section>
      <section className="cta-section container"><div><span className="section-kicker">BUILD YOUR TEAM</span><h2>Great people make<br />great things happen.</h2><p>Meet your next teammate with HireHub.</p></div><Link to="/employer" className="button button-dark">I'm hiring <ArrowRight size={17} /></Link><Building2 className="cta-watermark" /></section>
    </>
  )
}