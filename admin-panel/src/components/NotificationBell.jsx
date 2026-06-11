import React, { useState } from 'react'
import { useNotification } from '../hooks/useNotification'
import './NotificationBell.css'

function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false)
  const { notifications, unreadCount, markAsRead, clearAll } = useNotification()

  // FIX: Handle notification click to mark as read
  const handleNotificationClick = (id) => {
    markAsRead(id)
  }

  return (
    <div className="notification-bell">
      <button
        className="bell-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Notifications"
      >
        🔔
      </button>

      {/* FIX: Display unread count badge */}
      {unreadCount > 0 && (
        <span className="bell-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
      )}

      {/* FIX: Notification dropdown panel */}
      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button
                className="clear-btn"
                onClick={clearAll}
                title="Clear all notifications"
              >
                ✕
              </button>
            )}
          </div>

          <div className="notification-list">
            {notifications.length === 0 ? (
              <div className="empty-notifications">
                <p>No notifications</p>
              </div>
            ) : (
              notifications.map(notif => (
                <div
                  key={notif.id}
                  className={`notification-item ${notif.read ? 'read' : 'unread'}`}
                  onClick={() => handleNotificationClick(notif.id)}
                >
                  {/* FIX: Display notification type icon */}
                  <span className="notif-icon">
                    {notif.type === 'order' && '📦'}
                    {notif.type === 'product' && '🛍️'}
                    {notif.type === 'user' && '👤'}
                    {notif.type === 'system' && 'ℹ️'}
                    {!notif.type && 'ℹ️'}
                  </span>

                  <div className="notif-content">
                    <p className="notif-title">{notif.title || notif.message}</p>
                    {notif.title && <small className="notif-message">{notif.message}</small>}
                  </div>

                  {!notif.read && <span className="read-indicator"></span>}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
