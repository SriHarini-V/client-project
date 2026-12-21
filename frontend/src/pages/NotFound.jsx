import { Link } from 'react-router-dom'
export default function NotFound() {
  return <section className="empty-state not-found"><span className="section-kicker">404 · PAGE NOT FOUND</span><h1>Looks like this role<br />has moved on.</h1><p>The page you’re looking for isn’t here.</p><Link to="/" className="button button-primary">Back to home</Link></section>
}