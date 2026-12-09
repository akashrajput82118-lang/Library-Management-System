
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminRoute() {
  const { isAdmin, loading } = useAuth()

  if (loading) {
    return (
      <div className="fullscreen-loader">
        <span className="spinner" />
        <p>Checking permissions…</p>
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/user" replace />
  }

  return <Outlet />
}
