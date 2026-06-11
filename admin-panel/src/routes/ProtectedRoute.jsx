import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import AdminLayout from '../layout/AdminLayout'
import Loader from '../components/Loader'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <Loader />
  }

  // FIX: Redirect to login if not authenticated, preserving original location
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // FIX: Wrap protected routes with AdminLayout
  return <AdminLayout>{children}</AdminLayout>
}

export default ProtectedRoute
