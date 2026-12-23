import { Link, NavLink } from 'react-router-dom'
import { BriefcaseBusiness, Menu } from 'lucide-react'

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link to="/" className="brand" aria-label="HireHub home">
          <span className="brand-mark"><BriefcaseBusiness size={20} strokeWidth={2.4} /></span>
          <span>hire<span className="brand-accent">hub</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/jobs">Find jobs</NavLink>
          <NavLink to="/employer">For employers</NavLink>
        </nav>
        <div className="nav-actions">
          <button className="text-button" type="button">Log in</button>
          <button className="button button-dark button-small" type="button">Sign up</button>
        </div>
        <button className="mobile-menu" aria-label="Menu" type="button"><Menu size={22} /></button>
      </div>
    </header>
  )
}