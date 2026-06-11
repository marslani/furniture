import React, { createContext, useContext, useEffect, useState } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadUser = async () => {
    try {
      const response = await authAPI.me()
      setUser(response.data)
      setIsAuthenticated(true)
    } catch (error) {
      const status = error.response?.status
      const isAuthError = status === 401 || status === 403

      if (isAuthError) {
        try {
          const refreshResponse = await authAPI.refresh()
          if (refreshResponse.data?.accessToken) {
            localStorage.setItem('token', refreshResponse.data.accessToken)
          }
          const retry = await authAPI.me()
          setUser(retry.data)
          setIsAuthenticated(true)
          return
        } catch (refreshError) {
          console.warn('Refresh failed:', refreshError)
        }
      }

      setUser(null)
      setIsAuthenticated(false)
      localStorage.removeItem('token')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUser()
  }, [])

  const login = async (email, password) => {
    const response = await authAPI.login({ email, password })
    const token = response.data.accessToken || response.data.token

    if (token) {
      localStorage.setItem('token', token)
    }

    await loadUser()
    return response.data
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.warn('Logout request failed:', error)
    }

    localStorage.removeItem('token')
    setUser(null)
    setIsAuthenticated(false)
  }

  const register = async (name, email, password) => {
    const response = await authAPI.register({ name, email, password })
    const token = response.data.accessToken || response.data.token

    if (token) {
      localStorage.setItem('token', token)
    }

    await loadUser()
    return response.data
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        logout,
        register,
        loadUser
      }}
    >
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
