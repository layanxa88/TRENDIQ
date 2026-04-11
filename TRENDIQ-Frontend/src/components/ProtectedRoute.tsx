import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'

interface Props {
  children?: React.ReactNode
  requireAdmin?: boolean
}

const ProtectedRoute: React.FC<Props> = ({ children, requireAdmin }) => {
  const { isAuthenticated, isLoading, user } = useUser()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f7f5]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requireAdmin && user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN') {
    return <Navigate to="/dashboard" replace />
  }

  return children ? <>{children}</> : <Outlet />
}

export default ProtectedRoute
