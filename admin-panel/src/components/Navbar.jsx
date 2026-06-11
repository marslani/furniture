import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import NotificationBell from './NotificationBell'
import './Navbar.css'

function Navbar() {
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [currentTime, setCurrentTime] = useState('')

  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date()
      setCurrentTime(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
      )
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const handleSearch = useCallback((value) => {
    setSearchQuery(value)

    if (value.trim().length > 0) {
      navigate(`/products?search=${encodeURIComponent(value)}`)
    }
  }, [navigate])

  const handleSearchSubmit = (e) => {
    e.preventDefault()

    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()

    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  return (
    <nav className="navbar">

      <div className="navbar-left">
        <div>
          <h1>Dashboard</h1>
          <span>
            {getGreeting()}, {user?.name || 'Admin'}
          </span>
        </div>
      </div>


      <div className="navbar-right">

        <div className="time-widget">
          🕒 {currentTime}
        </div>

        <NotificationBell />

        <div className="user-profile">

          <div className="profile-avatar">
            {user?.name
              ?.charAt(0)
              ?.toUpperCase() || 'A'}
          </div>

          <div className="user-info">
            <p>
              {user?.name || 'Admin User'}
            </p>

            <span>
              🟢 Administrator
            </span>
          </div>

        </div>

      </div>

    </nav>
  )
}

export default Navbar

