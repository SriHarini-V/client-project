export const API = import.meta.env.VITE_API_URL || '/api'

export function getSession() {
  try { return JSON.parse(sessionStorage.getItem('hirehub')) } catch { return null }
}

export function setSession(session) {
  if (session) sessionStorage.setItem('hirehub', JSON.stringify(session))
  else sessionStorage.removeItem('hirehub')
  window.dispatchEvent(new Event('session'))
}

export async function request(path, { method = 'GET', body } = {}) {
  const session = getSession()
  const isForm = body instanceof FormData
  const headers = {}
  if (session) headers.Authorization = `Bearer ${session.token}`
  if (body && !isForm) headers['Content-Type'] = 'application/json'
  const response = await fetch(`${API}${path}`, { method, headers, body: body && !isForm ? JSON.stringify(body) : body })
  const data = await response.json().catch(() => ({}))
  if (response.status === 401 && session) setSession(null)
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`)
  return data
}
