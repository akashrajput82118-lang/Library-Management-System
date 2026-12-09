
import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'

export default function UserBooksPage() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [issuingId, setIssuingId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const loadBooks = async () => {
    try {
      const response = await api.get('/books')
      setBooks(response.data || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBooks()
  }, [])

  const handleIssue = async (bookId) => {
    setError('')
    setMessage('')
    setIssuingId(bookId)

    try {
      await api.post('/issues/me', { bookId })

      setMessage('Book issued successfully.')
      await loadBooks()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIssuingId(null)
    }
  }

  const filteredBooks = books.filter((book) => {
    const value = [
      book.title,
      book.author,
      book.category
    ].join(' ').toLowerCase()

    return value.includes(search.toLowerCase())
  })

  if (loading) return <p>Loading books...</p>

  return (
    <div>
      <div className="page-heading">
        <h1>Browse Books</h1>
        <p>Explore the library and issue available books.</p>
      </div>

      {message && <div className="auth-success">{message}</div>}
      {error && <div className="auth-error">{error}</div>}

      <input
        className="user-search"
        type="search"
        placeholder="Search by title, author or category..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filteredBooks.length === 0 ? (
        <div className="user-panel">
          <p>No books found.</p>
        </div>
      ) : (
        <div className="user-book-grid">
          {filteredBooks.map((book) => {
            const bookId = book.bookId ?? book.id
            const available = Number(book.availableCopies ?? 0)

            return (
              <article
                className="user-book-card"
                key={bookId}
              >
                <div className="user-book-cover">📚</div>

                <div className="user-book-details">
                  <h3>{book.title}</h3>

                  <p>
                    <strong>Author:</strong> {book.author || '-'}
                  </p>

                  <p>
                    <strong>Category:</strong> {book.category || '-'}
                  </p>

                  <p>
                    <strong>Available Copies:</strong> {available}
                  </p>

                  <button
                    className="user-primary-button"
                    disabled={available <= 0 || issuingId !== null}
                    onClick={() => handleIssue(bookId)}
                  >
                    {issuingId === bookId
                      ? 'Issuing...'
                      : available > 0
                        ? 'Issue Book'
                        : 'Not Available'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
