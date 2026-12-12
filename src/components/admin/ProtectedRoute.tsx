import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Loader } from '../ui/Feedback'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { email, isReady } = useAuth()
  const location = useLocation()

  if (!isReady) {
    return (
      <div className="admin-loading">
        <Loader label="Verificando acceso…" />
      </div>
    )
  }

  if (!email) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}
