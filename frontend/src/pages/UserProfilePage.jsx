
import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function UserProfilePage() {
  const { user } = useAuth()

  const [profile, setProfile] = useState(null)
  const [studentId, setStudentId] = useState('')
  const [phone, setPhone] = useState('')
  const [department, setDepartment] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      try {
        const response = await api.get('/students/me')

        if (active) {
          setProfile(response.data)
          setStudentId(String(response.data.studentId ?? ''))
          setPhone(response.data.phone ?? '')
          setDepartment(response.data.department ?? '')
        }
      } catch (err) {
        if (active && err.response?.status !== 404) {
          setError(getErrorMessage(err))
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!studentId.trim() || !/^\d+$/.test(studentId.trim())) {
      setError('Enter a valid numeric Student ID.')
      return
    }

    setSaving(true)

    try {
      const response = await api.post('/students/me', {
        studentId: Number(studentId),
        phone: phone.trim(),
        department: department.trim()
      })

      setProfile(response.data)
      setMessage('Your profile has been saved successfully.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>Loading profile...</p>

  return (
    <div>
      <div className="page-heading">
        <h1>My Profile</h1>
        <p>Manage your library membership details.</p>
      </div>

      {message && <div className="auth-success">{message}</div>}
      {error && <div className="auth-error">{error}</div>}

      <div className="user-panel profile-panel">
        <h2>{profile ? 'Your Profile' : 'Complete Your Profile'}</h2>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            value={profile?.name || ''}
            placeholder={user || 'Your registered name'}
            disabled
          />

          <label>Email Address</label>
          <input
            value={profile?.email || user || ''}
            disabled
          />

          <label>Student ID</label>
          <input
            type="text"
            inputMode="numeric"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="Enter your Student ID"
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            maxLength={15}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
          />

          <label>Department</label>
          <input
            value={department}
            maxLength={250}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Example: CSIT"
          />

          <button
            className="user-primary-button"
            type="submit"
            disabled={saving}
          >
            {saving
              ? 'Saving...'
              : profile
                ? 'Update Profile'
                : 'Create Profile'}
          </button>
        </form>
      </div>
    </div>
  )
}
