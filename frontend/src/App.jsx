
import { Navigate, Route, Routes } from 'react-router-dom'

import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import UserRoute from './components/UserRoute'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

import DashboardPage from './pages/DashboardPage'
import BooksPage from './pages/BooksPage'
import StudentsPage from './pages/StudentsPage'
import IssuesPage from './pages/IssuesPage'

import UserDashboard from './pages/UserDashboard'
import UserBooksPage from './pages/UserBooksPage'
import UserIssuesPage from './pages/UserIssuesPage'
import UserProfilePage from './pages/UserProfilePage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>

          {/* Admin-only routes */}
          <Route element={<AdminRoute />}>
            <Route index element={<DashboardPage />} />
            <Route path="books" element={<BooksPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="issues" element={<IssuesPage />} />
          </Route>

          {/* Normal-user-only routes */}
          <Route element={<UserRoute />}>
            <Route path="user" element={<UserDashboard />} />
            <Route path="user/books" element={<UserBooksPage />} />
            <Route path="user/issues" element={<UserIssuesPage />} />
            <Route path="user/profile" element={<UserProfilePage />} />
          </Route>

        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
