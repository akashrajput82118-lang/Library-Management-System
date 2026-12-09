
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/client'
import '../styles/role-pages.css'

export default function LoginPage() {
  const { user, role, login, loading } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return <div className="auth-loading">Loading...</div>
  }

  if (user) {
    return (
      <Navigate
        to={role === 'ROLE_ADMIN' ? '/' : '/user'}
        replace
      />
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const result = await login(email.trim(), password)

      const destination =
        result.role === 'ROLE_ADMIN' ? '/' : '/user'

      navigate(location.state?.from || destination, {
        replace: true
      })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-heading">
          <h1>Welcome Back</h1>
          <p>Login to your Library Management account</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        <button
          className="auth-submit"
          type="submit"
          disabled={submitting}
        >
          {submitting ? 'Logging in...' : 'Login'}
        </button>

        <p className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register">Register here</Link>
        </p>
      </form>
    </div>
  )
}
