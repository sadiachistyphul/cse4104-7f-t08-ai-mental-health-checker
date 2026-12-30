import { useEffect, useState } from 'react'
import api from '../api/client'
import { AuthContext } from './useAuth'

function readUser() {
  try {
    if (!localStorage.getItem('token')) return null
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser)

  useEffect(() => {
    const clear = () => setUser(null)
    window.addEventListener('auth:logout', clear)
    return () => window.removeEventListener('auth:logout', clear)
  }, [])

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { token, user } = res.data.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setUser(user)
    return user
  }

  const updateUser = (next) => {
    localStorage.setItem('user', JSON.stringify(next))
    setUser(next)
  }

  const register = (form) => api.post('/auth/register', form)

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // log out on this device even if the server is unreachable
    }
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

