import { Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, Users, ChartNoAxesCombined, CheckCircle2 } from 'lucide-react'

export default function Employer() {
  return <section className="employer-page">
    <div className="container employer-hero">
      <div className="employer-copy"><span className="section-kicker">FOR EMPLOYERS</span><h1>Meet the people<br /><span>who move you forward.</span></h1><p>Share your opportunity with a community of curious, motivated people ready to make an impact.</p><button className="button button-primary" type="button">Post a job <ArrowRight size={17} /></button><small className="prototype-note">Posting flow will be available in a later project milestone.</small></div>
      <div className="employer-visual"><div className="visual-card visual-main"><div className="visual-icon"><BriefcaseBusiness /></div><span className="visual-label">YOUR NEXT GREAT HIRE</span><h3>Start with the<br />right connection.</h3><div className="visual-line" /><div className="visual-footer"><span>HireHub talent network</span><Users size={18} /></div></div><div className="floating-card"><ChartNoAxesCombined size={19} /><div><strong>Better connections</strong><small>Built around people</small></div><CheckCircle2 className="check-icon" size={18} /></div></div>
    </div>
    <div className="employer-bottom"><div className="container employer-bottom-inner"><div><strong>01</strong><span>Share your role</span></div><div><strong>02</strong><span>Discover candidates</span></div><div><strong>03</strong><span>Build your team</span></div></div></div>
    <div className="container back-link"><Link to="/jobs">Explore current opportunities instead <ArrowRight size={16} /></Link></div>
  </section>
}