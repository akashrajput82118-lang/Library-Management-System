
import { useEffect, useState } from 'react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

export default function UserDashboard() {
  const { user } = useAuth()

  const [books, setBooks] = useState([])
  const [issues, setIssues] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      try {
        const results = await Promise.allSettled([
          api.get('/books'),
          api.get('/issues/me'),
          api.get('/students/me')
        ])

        if (!active) return

        if (results[0].status === 'fulfilled') {
          setBooks(results[0].value.data || [])
        }

        if (results[1].status === 'fulfilled') {
          setIssues(results[1].value.data || [])
        }

        if (results[2].status === 'fulfilled') {
          setProfile(results[2].value.data)
        }
      } catch {
        if (active) setError('Unable to load dashboard.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [])

  const activeIssues = issues.filter(
    (issue) => issue.status === 'ISSUED'
  )

  if (loading) return <p>Loading dashboard...</p>

  return (
    <div>
      <div className="page-heading">
        <h1>Welcome, {profile?.name || user || 'Member'}!</h1>
        <p>Here is your library activity overview.</p>
      </div>

      {error && <div className="auth-error">{error}</div>}

      <div className="user-stats">
        <div className="user-stat-card">
          <span>Available Books</span>
          <strong>{books.length}</strong>
        </div>

        <div className="user-stat-card">
          <span>Total Issues</span>
          <strong>{issues.length}</strong>
        </div>

        <div className="user-stat-card">
          <span>Currently Issued</span>
          <strong>{activeIssues.length}</strong>
        </div>

        <div className="user-stat-card">
          <span>Profile</span>
          <strong>{profile ? 'Complete' : 'Pending'}</strong>
        </div>
      </div>

      <div className="user-panel">
        <h2>Quick Actions</h2>

        <div className="user-actions">
          <Link to="/user/books" className="user-action-link">
            Browse Books
          </Link>

          <Link to="/user/issues" className="user-action-link">
            View My Issues
          </Link>

          <Link to="/user/profile" className="user-action-link">
            My Profile
          </Link>
        </div>
      </div>

      <div className="user-panel">
        <h2>Currently Issued Books</h2>

        {activeIssues.length === 0 ? (
          <p>You don't have any active issued books.</p>
        ) : (
          <div className="user-table-wrap">
            <table className="user-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {activeIssues.slice(0, 5).map((issue) => (
                  <tr key={issue.issueId ?? issue.id}>
                    <td>
                      {issue.book?.title || issue.bookTitle || 'Book'}
                    </td>
                    <td>{issue.issueDate || '-'}</td>
                    <td>{issue.dueDate || '-'}</td>
                    <td>
                      <span className="status-issued">ISSUED</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
