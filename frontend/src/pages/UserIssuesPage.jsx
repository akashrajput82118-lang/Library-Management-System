
import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'

export default function UserIssuesPage() {
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [returningId, setReturningId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadIssues = async () => {
    try {
      const response = await api.get('/issues/me')
      setIssues(response.data || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadIssues()
  }, [])

  const handleReturn = async (issue) => {
    const issueId = issue.issueId ?? issue.id

    if (!window.confirm('Are you sure you want to return this book?')) {
      return
    }

    setError('')
    setMessage('')
    setReturningId(issueId)

    try {
      await api.put(`/issues/me/${issueId}/return`)

      setMessage('Book returned successfully.')
      await loadIssues()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setReturningId(null)
    }
  }

  if (loading) return <p>Loading your issues...</p>

  return (
    <div>
      <div className="page-heading">
        <h1>My Issues</h1>
        <p>View your issued and returned books.</p>
      </div>

      {message && <div className="auth-success">{message}</div>}
      {error && <div className="auth-error">{error}</div>}

      <div className="user-panel">
        {issues.length === 0 ? (
          <p>You haven't issued any books yet.</p>
        ) : (
          <div className="user-table-wrap">
            <table className="user-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {issues.map((issue) => {
                  const issueId = issue.issueId ?? issue.id
                  const isIssued = issue.status === 'ISSUED'

                  return (
                    <tr key={issueId}>
                      <td>
                        {issue.book?.title || issue.bookTitle || '-'}
                      </td>

                      <td>{issue.issueDate || '-'}</td>
                      <td>{issue.dueDate || '-'}</td>
                      <td>{issue.returnDate || '-'}</td>

                      <td>
                        <span
                          className={
                            isIssued
                              ? 'status-issued'
                              : 'status-returned'
                          }
                        >
                          {issue.status}
                        </span>
                      </td>

                      <td>
                        {isIssued ? (
                          <button
                            className="user-return-button"
                            disabled={returningId !== null}
                            onClick={() => handleReturn(issue)}
                          >
                            {returningId === issueId
                              ? 'Returning...'
                              : 'Return Book'}
                          </button>
                        ) : (
                          <span>Completed</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
