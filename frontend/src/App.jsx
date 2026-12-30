import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import AuthPage from './pages/AuthPage'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Assessment from './pages/Assessment'
import Crisis from './pages/Crisis'
import Mood from './pages/Mood'
import AiInsights from './pages/AiInsights'
import Wellness from './pages/Wellness'
import Placeholder from './pages/Placeholder'

const page = (path, title) => (
  <Route key={path} path={path} element={<Placeholder title={title} />} />
)

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/register" element={<AuthPage key="register" mode="register" />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/mood" element={<Mood />} />
          <Route path="/ai" element={<AiInsights />} />
          <Route path="/wellness" element={<Wellness />} />
          <Route path="/crisis" element={<Crisis />} />
          <Route path="/profile" element={<Profile />} />
          <Route element={<ProtectedRoute role="admin" />}>
            {page('/admin', 'Admin Panel')}
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}








