import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { orderAPI, getMediaUrl } from '../services/api'
import Modal from '../components/Modal'
import './Orders.css'

function Orders() {
  const { user, isAuthenticated, loading } = useAuth()
  const [orders, setOrders] = useState([])
  const [fetching, setFetching] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadOrders = async () => {
      if (!isAuthenticated) return

      setFetching(true)
      setError(null)

      try {
        const orderRes = await orderAPI.getAll({ page: 1, limit: 20 })
        setOrders(orderRes.data.orders || [])
      } catch (err) {
        const errorMsg = err.response?.data?.message || err.message || 'Unable to load your orders. Please try again.'
        setError(errorMsg)
      } finally {
        setFetching(false)
      }
    }

    loadOrders()
  }, [isAuthenticated])

  const handleDelete = async (id) => {
    setConfirmDeleteId(id)
  }

  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const confirmDelete = async () => {
    if (!confirmDeleteId) return
    try {
      await orderAPI.delete(confirmDeleteId)
      setOrders((prev) => prev.filter((o) => o._id !== confirmDeleteId))
      setConfirmDeleteId(null)
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Unable to remove order.'
      setError(errorMsg)
      setConfirmDeleteId(null)
    }
  }

  if (loading) {
    return (
      <div className="orders-page">
        <div className="orders-hero-card orders-loading-card">
          <h1>Loading Orders...</h1>
          <p>Please wait while we retrieve your order history.</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="orders-page">
        <div className="orders-hero-card orders-empty-card">
          <h1>Account Required</h1>
          <p>You need to login or create an account to view your order history.</p>
          <div className="orders-btn-row">
            <Link to="/login" className="orders-cta-btn">Login</Link>
            <Link to="/register" className="orders-link">Create Account</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="orders-page">
      <div className="orders-shell">
        <div className="orders-hero">
          <div className="orders-hero-card orders-hero-copy">
            <span className="premium-badge">Order History</span>
            <h1>Your order list</h1>
            <p>Explore your premium furniture purchases with polished delivery status, rich order details, and smooth animated transitions.</p>
          </div>

          <div className="orders-hero-card orders-metrics">
            <div className="metric-card">
              <strong>{orders.length}</strong>
              <span>Total orders</span>
            </div>
            <Link to="/account" className="metric-card metric-link">
              <strong>Account</strong>
              <span>Back to dashboard</span>
            </Link>
          </div>
        </div>

        {error && <div className="orders-error">{error}</div>}

        <section className="orders-section">
          <h2>Recent orders</h2>
          {fetching ? (
            <p className="orders-status-message">Loading your orders...</p>
          ) : orders.length === 0 ? (
            <p className="orders-status-message">No order history found yet. Start shopping to see your purchase details here.</p>
          ) : (
            <div className="order-list">
              {orders.map((order) => {
                const statusClass = order.status ? order.status.toLowerCase().replace(/\s+/g, '-') : 'pending'
                return (
                  <div key={order._id} className="order-card">
                    <div className="order-card-header">
                      <strong>Order #{order._id.slice(-8)}</strong>
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>

                    {Array.isArray(order.orderItems) && order.orderItems.length > 0 && (
                      <div className="order-item-thumbnails">
                        {order.orderItems.map((item) => (
                          <div key={item._id || item.product} className="order-item-thumb">
                            {item.image ? (
                              <img src={getMediaUrl(item.image)} alt={item.name || 'Product'} />
                            ) : (
                              <div className="thumb-fallback">No image</div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <p>
                      <strong>Status:</strong>
                      <span className={`order-pill ${statusClass}`}>{order.status || 'Pending'}</span>
                    </p>
                    <p><strong>Payment:</strong> {order.isPaid ? 'Paid' : 'Pending'}</p>
                    <p><strong>Delivery:</strong> {order.isDelivered ? `Delivered on ${new Date(order.deliveredAt).toLocaleDateString()}` : 'In transit'}</p>
                    <p><strong>Total:</strong> ${order.totalPrice?.toFixed(2) ?? '0.00'}</p>
                    {order.shippingAddress?.address && (
                      <p><strong>Address:</strong> {order.shippingAddress.address}, {order.shippingAddress.city}</p>
                    )}
                    <div className="orders-action-row">
                      <Link to={`/orders/${order._id}`} className="orders-detail-link">
                        View order details
                      </Link>
                      <button type="button" className="orders-remove-btn" onClick={() => handleDelete(order._id)}>Remove</button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
        <Modal
          isOpen={!!confirmDeleteId}
          title="Confirm removal"
          onClose={() => setConfirmDeleteId(null)}
          onConfirm={confirmDelete}
          confirmText="Remove"
        >
          <div className="confirm-delete-modal">
            <p>Are you sure you want to remove this order? This action cannot be undone.</p>
          </div>
        </Modal>
      </div>
    </div>
  )
}

export default Orders
