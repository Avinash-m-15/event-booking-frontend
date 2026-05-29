import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { jwtDecode } from 'jwt-decode'
import type { JwtPayload } from '@/types'

interface ProtectedRouteProps {
  children: React.ReactNode
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { token, logout } = useAuthStore()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  try {
    const decoded = jwtDecode<JwtPayload>(token)
    
    if (decoded.exp && (decoded.exp * 1000 < Date.now())) {
      logout()
      return <Navigate to="/login" replace />
    }
  } catch (error) {
    logout()
    return <Navigate to="/login" replace />
  }

  return children
}

function AdminRoute({ children }: ProtectedRouteProps) {
  const { token, role, logout } = useAuthStore()

  if (!token) return <Navigate to="/login" replace />
  
  // Apply the same preemptive check for admins
  try {
    const decoded = jwtDecode<JwtPayload>(token)
    if (decoded.exp && (decoded.exp * 1000 < Date.now())) {
      logout()
      return <Navigate to="/login" replace />
    }
  } catch (error) {
    logout()
    return <Navigate to="/login" replace />
  }

  if (role !== 'ROLE_ADMIN' && role !== 'ROLE_ORGANIZER') {
    return <Navigate to="/" replace />
  }

  return children
}

export { AdminRoute }
export default ProtectedRoute