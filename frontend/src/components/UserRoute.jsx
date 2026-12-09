
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function UserRoute() {
  const { isUser, loading } = useAuth()

  if (loading) {
    return (
      <div className="fullscreen-loader">
        <span className="spinner" />
        <p>Checking permissions...</p>
      </div>
    )
  }

  if (!isUser) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
