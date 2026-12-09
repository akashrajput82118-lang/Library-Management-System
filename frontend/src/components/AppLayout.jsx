
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/role-pages.css'

export default function AppLayout() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const adminLinks = [
    { to: '/', label: 'Dashboard', end: true },
    { to: '/books', label: 'Books' },
    { to: '/students', label: 'Students' },
    { to: '/issues', label: 'Issue / Return' }
  ]

  const userLinks = [
    { to: '/user', label: 'Dashboard', end: true },
    { to: '/user/books', label: 'Browse Books' },
    { to: '/user/issues', label: 'My Issues' },
    { to: '/user/profile', label: 'My Profile' }
  ]

  const links = isAdmin ? adminLinks : userLinks

  return (
    <div className="role-layout">
      <aside className="role-sidebar">
        <div className="role-brand">
          <h2>Library System</h2>
          <span>{isAdmin ? 'Admin Portal' : 'User Portal'}</span>
        </div>

        <div className="role-user">
          <div className="role-avatar">
            {(user || 'U').charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{user || 'User'}</strong>
            <small>{isAdmin ? 'Administrator' : 'Library Member'}</small>
          </div>
        </div>

        <nav className="role-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                isActive ? 'role-nav-link active' : 'role-nav-link'
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          className="role-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      <main className="role-main">
        <header className="role-topbar">
          <div>
            <strong>{isAdmin ? 'Administrator' : 'Member Area'}</strong>
            <small>Library Management System</small>
          </div>
        </header>

        <section className="role-content">
          <Outlet />
        </section>
      </main>
    </div>
  )
}
