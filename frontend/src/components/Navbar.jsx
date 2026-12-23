import { Link, NavLink } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'

import useSession from '../useSession'

export default function Navbar() {
  const session = useSession()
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
          {session ? <Link className="text-button" to="/account">My account</Link> : <>
            <Link className="text-button" to="/account">Log in</Link>
            <Link className="button button-dark button-small" to="/account?mode=register">Sign up</Link></>}
        </div>
      </div>
    </header>
  )
}