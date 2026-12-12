import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api, getToken, setToken } from '../lib/api'

interface AuthContextValue {
  email: string | null
  isReady: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      setIsReady(true)
      return
    }
    api
      .adminMe()
      .then((result) => setEmail(result.email))
      .catch(() => setToken(null))
      .finally(() => setIsReady(true))
  }, [])

  const login = useCallback(async (loginEmail: string, password: string) => {
    const result = await api.adminLogin(loginEmail, password)
    setToken(result.token)
    setEmail(result.email)
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setEmail(null)
  }, [])

  const value = useMemo(() => ({ email, isReady, login, logout }), [email, isReady, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
