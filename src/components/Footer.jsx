import { Link } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link to="/" className="brand footer-brand">
            <span className="brand-mark"><BriefcaseBusiness size={18} /></span>
            <span>hire<span className="brand-accent">hub</span></span>
          </Link>
          <p>Good work starts with the right opportunity.</p>
        </div>
        <span className="copyright">© 2026 HireHub. UI prototype.</span>
      </div>
    </footer>
  )
}