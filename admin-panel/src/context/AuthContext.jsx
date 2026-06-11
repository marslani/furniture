import React, { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'
import { closeSocket } from '../services/socketService'

export const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  // On mount, fetch current profile if token cookie exists
  useEffect(() => {
    const init = async () => {
      try {
        const res = await authAPI.me()
        setUser(res.data)
        setIsAuthenticated(true)
      } catch (err) {
        // not logged in or cookie expired
        setUser(null)
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  // FIX: Updated login to use /api/auth/login endpoint with proper bcrypt password handling
  const login = async (email, password) => {
    try {
      if (!email || !password) {
        return { success: false, message: 'Email and password are required' }
      }

      // call login endpoint; cookies will be set by server
      // interceptor in api.js will automatically fetch and include CSRF token
      const response = await authAPI.login({ email, password })
      const { _id, name, email: respEmail, role } = response.data

      const userData = {
        id: _id,
        email: respEmail,
        name,
        role,
        avatar: name?.charAt(0)?.toUpperCase() || '👨‍💼'
      }

      setUser(userData)
      setIsAuthenticated(true)
      return { success: true }
    } catch (error) {
      const status = error.response?.status
      const serverMessage = error.response?.data?.message
      console.error('Login failed:', serverMessage || error.message)

      if (status === 401) {
        return { success: false, message: 'Invalid credentials' }
      }
      if (status === 429) {
        return { success: false, message: 'Too many login attempts. Please wait and try again.' }
      }
      if (status === 403) {
        return { success: false, message: 'Access denied. CSRF validation failed.' }
      }

      return { success: false, message: serverMessage || 'Login failed. Please try again.' }
    }
  }

  // FIX: Updated logout to call backend logout endpoint and clear state
  const logout = async () => {
    try {
      // interceptor will handle CSRF token when calling logout as it's a POST
      await authAPI.logout()
    } catch (error) {
      console.error('Logout API error:', error.message)
    } finally {
      closeSocket()
      setUser(null)
      setIsAuthenticated(false)
      console.log('Logged out successfully')
    }
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
