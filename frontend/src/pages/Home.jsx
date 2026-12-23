import { Link } from 'react-router-dom'
import { ArrowRight, Search, Building2, Users, Sparkles, ShieldCheck, Zap } from 'lucide-react'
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
          <form className="search-panel" action="/jobs">
            <label><Search size={19} /><input name="search" aria-label="Search jobs" placeholder="Job title, company or location" /></label>
            <button className="button button-primary search-submit">Search jobs <ArrowRight size={17} /></button>
          </form>
          <div className="hero-decoration decor-one" /><div className="hero-decoration decor-two" />
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div><span className="section-kicker">CURATED FOR YOU</span><h2>Explore featured roles</h2><p>Sample listings for illustration. See Find jobs for live roles.</p></div>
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