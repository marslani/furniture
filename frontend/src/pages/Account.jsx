import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { orderAPI } from '../services/api'
import './Account.css'

function Account() {
  const { user, isAuthenticated, loading, logout } = useAuth()
  const [orders, setOrders] = useState([])
  const [fetching, setFetching] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadAccountData = async () => {
      if (!isAuthenticated) {
        return
      }

      setFetching(true)
      setError(null)

      try {
        const orderRes = await orderAPI.getAll({ page: 1, limit: 10 })
        setOrders(orderRes.data.orders || [])
      } catch (err) {
        setError('Unable to load your account details. Please try again.')
      } finally {
        setFetching(false)
      }
    }

    loadAccountData()
  }, [isAuthenticated])

  if (loading) {
    return (
      <div className="account-page">
        <div className="account-hero-card" style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center' }}>
          <h1>Loading Account...</h1>
          <p>Please wait while we retrieve your profile and orders.</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    // return (
    //   <div className="account-page">
    //     <div className="account-hero-card" style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center' }}>
    //       <h1>Account Required</h1>
    //       <p>You need to login or create an account to view your profile and order history.</p>
    //       <div className="account-btn-row">
    //         <Link to="/login" className="account-cta-btn">Login</Link>
    //         <Link to="/register" className="account-link">Create Account</Link>
    //       </div>
    //     </div>
    //   </div>
    // )









    return (
  <div className="account-page">
    <div className="account-required-card">

      <div className="account-required-icon">
        🔐
      </div>

      <span className="account-required-badge">
        Secure Access
      </span>

      <h1>Account Required</h1>

      <p>
        Login or create an account to access your profile,
        order history, wishlist and premium shopping features.
      </p>

      <div className="account-btn-row">
        <Link to="/login" className="account-cta-btn">
          Login
        </Link>

        <Link to="/register" className="account-secondary-btn">
          Create Account
        </Link>
      </div>

    </div>
  </div>
)
  }

  const orderCount = orders.length
  const cartCount = user?.cartItems?.length || 0
  const wishlistCount = user?.wishlistItems?.length || 0
  const latestOrder = orders[0]

  return (
    <div className="account-page">
      <div className="account-shell">
        <div className="account-hero">
          <div className="account-hero-card account-hero-copy">
            <span className="premium-badge">Premium Account</span>
            <h1>Welcome back, {user?.name || 'valued customer'}.</h1>
            <p>Explore your order history and delivery status from one luxurious dashboard.</p>
          </div>

          <div className="account-hero-card account-metrics">
            <Link to="/orders" className="metric-card" style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
              <strong>{orderCount}</strong>
              <span>Orders placed</span>
            </Link>
            <Link to="/cart" className="metric-card" style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
              <strong>{cartCount}</strong>
              <span>Saved Cart</span>
            </Link>
            <Link to="/wishlist" className="metric-card" style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
              <strong>{wishlistCount}</strong>
              <span>Saved Wishlist</span>
            </Link>
            <Link to="/orders" className="account-cta-btn" style={{ justifySelf: 'stretch', textAlign: 'center' }}>
              View all orders
            </Link>
          </div>
        </div>

        <div className="account-summary-grid">
          <div className="profile-card">
            <h2>Profile Overview</h2>
            <ul className="profile-list">
              {user?.name && <li><strong>Name</strong><span>{user.name}</span></li>}
              {user?.email && <li><strong>Email</strong><span>{user.email}</span></li>}
              {user?._id && <li><strong>Account ID</strong><span>{user._id}</span></li>}
              {user?.role && <li><strong>Role</strong><span>{user.role}</span></li>}
              {user?.createdAt && <li><strong>Member since</strong><span>{new Date(user.createdAt).toLocaleDateString()}</span></li>}
            </ul>
            <div className="account-btn-row">
              <button className="account-cta-btn" onClick={logout}>Logout</button>
              <Link to="/products" className="account-link">Shop new arrivals</Link>
            </div>
          </div>

          <div className="quick-card">
            <h2>Quick Features</h2>
            <ul className="quick-list">
              <li><strong>Latest delivery</strong><span>{latestOrder ? latestOrder.status || 'Pending' : 'No recent order'}</span></li>
              <li><strong>Last payment</strong><span>{latestOrder ? (latestOrder.isPaid ? 'Paid' : 'Pending') : 'Not available'}</span></li>
            </ul>
            <p style={{ color: 'rgba(255,255,255,0.72)', marginTop: '1rem' }}>Your data stays saved across login sessions so you can continue shopping and tracking deliveries whenever you return.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Account
