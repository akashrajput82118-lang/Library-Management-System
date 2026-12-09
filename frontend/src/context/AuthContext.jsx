
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react'

import api, { TOKEN_KEY, USER_KEY } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(USER_KEY)

    setUser(null)
    setRole(null)
  }, [])

  const loadCurrentUser = useCallback(async () => {
    const response = await api.get('/auth/me')

    const username = response.data.username

    const authorities = response.data.roles || []

    const roles = authorities.map((item) =>
      typeof item === 'string' ? item : item.authority
    )

    const currentRole = roles.includes('ROLE_ADMIN')
      ? 'ROLE_ADMIN'
      : roles.includes('ROLE_USER')
        ? 'ROLE_USER'
        : null

    if (!currentRole) {
      throw new Error('No valid user role found.')
    }

    setUser(username)
    setRole(currentRole)

    sessionStorage.setItem(USER_KEY, username)

    return {
      username,
      role: currentRole
    }
  }, [])

  // Restore existing login session after page refresh.
  useEffect(() => {
    let active = true

    const token = sessionStorage.getItem(TOKEN_KEY)

    if (!token) {
      setLoading(false)
      return
    }

    loadCurrentUser()
      .catch(() => {
        if (active) clearSession()
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [loadCurrentUser, clearSession])

  // Handle expired or unauthorized sessions.
  useEffect(() => {
    const handleUnauthorized = () => clearSession()

    window.addEventListener(
      'library:unauthorized',
      handleUnauthorized
    )

    return () => {
      window.removeEventListener(
        'library:unauthorized',
        handleUnauthorized
      )
    }
  }, [clearSession])

  // Login for both Admin and Normal User.
  const login = useCallback(async (username, password) => {
    const response = await api.post('/auth/login', {
      username,
      password
    })

    const { token } = response.data

    sessionStorage.setItem(TOKEN_KEY, token)

    try {
      const currentUser = await loadCurrentUser()
      return currentUser
    } catch (error) {
      clearSession()
      throw error
    }
  }, [loadCurrentUser, clearSession])

  // Logout.
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // Always clear local session.
    } finally {
      clearSession()
    }
  }, [clearSession])

  const isAdmin = role === 'ROLE_ADMIN'
  const isUser = role === 'ROLE_USER'

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin,
        isUser,
        loading,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}
