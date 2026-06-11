import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import {
  initializeSocket,
  getSocket,
  onNotification,
  offNotification,
  onNewOrder,
  onOrderUpdate
} from '../services/socketService'
import { useAuth } from '../hooks/useAuth'

// FIX: Export NotificationContext for use in hooks
export const NotificationContext = createContext()

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const { user, isAuthenticated } = useAuth()

  // FIX: Initialize Socket.io when user authenticates
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      initializeSocket(user.id)

      // FIX: Listen for real-time notifications
      const handleNotification = (data) => {
        const newNotification = {
          id: Date.now(),
          ...data,
          timestamp: new Date(),
          read: false
        }
        addNotification(newNotification.message, data.type || 'info', 0)
        console.log('New notification received:', newNotification)
      }

      onNotification(handleNotification)

      return () => {
        offNotification(handleNotification)
      }
    }
  }, [isAuthenticated, user?.id])

  const addNotification = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now()
    const notification = { id, message, type }

    setNotifications(prev => [...prev, notification])
    setUnreadCount(prev => prev + 1)

    if (duration) {
      setTimeout(() => {
        removeNotification(id)
      }, duration)
    }

    return id
  }, [])

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id))
  }, [])

  // FIX: Mark notification as read
  const markAsRead = useCallback((id) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }, [])

  // FIX: Clear all notifications
  const clearAll = useCallback(() => {
    setNotifications([])
    setUnreadCount(0)
  }, [])

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        removeNotification,
        markAsRead,
        clearAll
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotification() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider')
  }
  return context
}
