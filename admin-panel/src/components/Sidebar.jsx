import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import './Sidebar.css'

function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()

  const menuItems = [
    { icon: '📊', label: 'Dashboard', path: '/dashboard' },
    { icon: '📈', label: 'Analytics', path: '/analytics' },
    { icon: '📦', label: 'Products', path: '/products' },
    { icon: '🧩', label: 'Categories', path: '/categories' },
    { icon: '📋', label: 'Orders', path: '/orders' },
    { icon: '👥', label: 'Users', path: '/users' },
    { icon: '⚙️', label: 'Settings', path: '/settings' }
  ]

  // FIX: Added logout handler that clears auth and redirects
  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await logout()
      navigate('/login', { replace: true })
    }
  }

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <h2>LUXE ADMIN</h2>
        <button 
          className="toggle-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <Link key={item.path} to={item.path} className="nav-item">
            <span className="nav-icon">{item.icon}</span>
            {!isCollapsed && <span className="nav-label">{item.label}</span>}
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
