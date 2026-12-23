import { useEffect, useState } from 'react'
import { getSession } from './api'

export default function useSession() {
  const [session, set] = useState(getSession)
  useEffect(() => {
    const update = () => set(getSession())
    window.addEventListener('session', update)
    return () => window.removeEventListener('session', update)
  }, [])
  return session
}
