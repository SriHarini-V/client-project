import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { request, setSession } from '../api'
import useSession from '../useSession'

export default function Account() {
  const session = useSession()
  const [params, setParams] = useSearchParams()
  const registering = params.get('mode') === 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'job_seeker' })
  const [message, setMessage] = useState('')
  const [mine, setMine] = useState([])
  const field = name => ({ value: form[name], onChange: e => setForm({ ...form, [name]: e.target.value }) })

  useEffect(() => {
    if (session?.user.role !== 'job_seeker') return
    request('/applications/my').then(data => setMine(data.applications)).catch(e => setMessage(e.message))
  }, [session])

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    try {
      if (registering) await request('/auth/register', { method: 'POST', body: form })
      setSession(await request('/auth/login', { method: 'POST', body: form }))
    } catch (error) { setMessage(error.message) }
  }

  if (session) return <section className="page-section container">
    <h2>Hello, {session.user.name}</h2>
    <p>Signed in as {session.user.role.replace('_', ' ')}.</p>
    <button className="button button-dark" type="button" onClick={() => setSession(null)}>Log out</button>
    {session.user.role === 'job_seeker' && <><h3>My applications</h3>
      {mine.length ? <ul>{mine.map(a => <li key={a.id}>{a.title} at {a.company}: <strong>{a.status}</strong></li>)}</ul> : <p>No applications yet.</p>}</>}
    {message && <p className="api-notice">{message}</p>}
  </section>

  return <section className="page-section container">
    <form className="stack-form" onSubmit={submit}>
      <h2>{registering ? 'Create account' : 'Log in'}</h2>
      {registering && <><label>Name<input required maxLength={100} {...field('name')} /></label>
        <label>I am a<select {...field('role')}><option value="job_seeker">Job seeker</option><option value="employer">Employer</option></select></label></>}
      <label>Email<input type="email" required {...field('email')} /></label>
      <label>Password<input type="password" required minLength={6} {...field('password')} /></label>
      {message && <p className="api-notice" role="alert">{message}</p>}
      <button className="button button-primary">{registering ? 'Sign up' : 'Log in'}</button>
      <button className="text-button" type="button" onClick={() => setParams(registering ? {} : { mode: 'register' })}>{registering ? 'I already have an account' : 'Create a new account'}</button>
    </form>
  </section>
}
