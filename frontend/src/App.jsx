import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Placeholder from './pages/Placeholder'

const page = (path, title) => (
  <Route key={path} path={path} element={<Placeholder title={title} />} />
)

export default function App() {
  return (
    <Routes>
      {page('/', 'Home')}
      {page('/login', 'Login')}
      {page('/register', 'Register')}

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {page('/dashboard', 'Dashboard')}
          {page('/assessment', 'Self-Assessment')}
          {page('/mood', 'Mood Entry')}
          {page('/ai', 'AI Insights')}
          {page('/wellness', 'Wellness')}
          {page('/crisis', 'Crisis Support')}
          {page('/profile', 'Profile')}
          <Route element={<ProtectedRoute role="admin" />}>
            {page('/admin', 'Admin Panel')}
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
