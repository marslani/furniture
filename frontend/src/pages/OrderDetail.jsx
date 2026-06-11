import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { orderAPI, getMediaUrl } from '../services/api'
import './Account.css'

function OrderDetail() {
  const { id } = useParams()
  const { isAuthenticated, loading } = useAuth()
  const [order, setOrder] = useState(null)
  const [fetching, setFetching] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadOrder = async () => {
      if (!isAuthenticated) return
      setFetching(true)
      setError(null)
      try {
        const res = await orderAPI.getById(id)
        setOrder(res.data)
      } catch (err) {
        setError('Unable to load order details. Please try again.')
      } finally {
        setFetching(false)
      }
    }

    loadOrder()
  }, [id, isAuthenticated])

  const getStatusClass = (status) => {
    switch ((status || 'pending').toLowerCase()) {
      case 'processing': return 'status-pill processing'
      case 'shipped': return 'status-pill shipped'
      case 'delivered': return 'status-pill delivered'
      case 'cancelled': return 'status-pill cancelled'
      default: return 'status-pill pending'
    }
  }

  const getPaymentClass = (verified) => verified ? 'status-pill paid' : 'status-pill pending'

  if (loading || fetching) {
    return (
      <div className="account-page">
        <div className="account-hero-card" style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center' }}>
          <h1>Loading order details...</h1>
          <p>Please wait while we retrieve your order information.</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="account-page">
        <div className="account-hero-card" style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center' }}>
          <h1>Account Required</h1>
          <p>You need to login to view this order.</p>
          <Link to="/login" className="account-cta-btn">Login</Link>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="account-page">
        <div className="account-hero-card" style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center' }}>
          <h1>Order not found</h1>
          <p>{error}</p>
          <Link to="/orders" className="account-link">Back to orders</Link>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="account-page">
        <div className="account-hero-card" style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center' }}>
          <h1>No order details available</h1>
          <Link to="/orders" className="account-link">Back to orders</Link>
        </div>
      </div>
    )
  }

  const orderStatus = order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : 'Pending'
  const paymentVerified = order.paymentVerified || false
  const paymentLabel = paymentVerified ? 'Verified' : 'Pending verification'

  return (
    <div className="account-page">
      <div className="account-shell">
        <div className="account-hero">
          <div className="account-hero-card account-hero-copy">
            <span className="premium-badge">Order Details</span>
            <h1>Order #{order._id.slice(-8)}</h1>
            <p>Luxury order summary with dynamic status, payment verification, and receipt preview.</p>
            <Link to="/orders" className="account-link">Back to orders</Link>
          </div>
        </div>

        <section className="account-section order-detail-grid">
          <div className="order-detail-card">
            <div className="order-detail-header">
              <div>
                <h2>Order summary</h2>
                <p className="order-detail-subtitle">A premium snapshot of your purchase and delivery progress.</p>
              </div>
              <div className={getStatusClass(orderStatus)}>{orderStatus}</div>
            </div>

            <div className="order-detail-meta">
              <div>
                <span className="meta-label">Payment status</span>
                <div className={getPaymentClass(paymentVerified)}>{paymentLabel}</div>
              </div>
              <div>
                <span className="meta-label">Payment method</span>
                <p>{order.paymentMethod || 'Not specified'}</p>
              </div>
              <div>
                <span className="meta-label">Order total</span>
                <p>${order.totalPrice?.toFixed(2) ?? '0.00'}</p>
              </div>
              <div>
                <span className="meta-label">Placed on</span>
                <p>{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              {order.shippingAddress?.address && (
                <div>
                  <span className="meta-label">Shipping address</span>
                  <p>{order.shippingAddress.address}, {order.shippingAddress.city}</p>
                </div>
              )}
            </div>

            {order.paymentReceipt && (
              <div className="receipt-card">
                <div className="receipt-card-title">Payment receipt</div>
                <img
                  className="receipt-image"
                  src={getMediaUrl(order.paymentReceipt)}
                  alt="Payment receipt"
                />
              </div>
            )}
          </div>

          <div className="order-list">
            <h2>Order items</h2>
            {Array.isArray(order.orderItems) && order.orderItems.length > 0 ? (
              order.orderItems.map(item => (
                <div key={item._id || item.product} className="order-item-card">
                  <div className="item-image">
                    {item.image ? (
                      <img src={getMediaUrl(item.image)} alt={item.name} />
                    ) : (
                      <div className="item-image-fallback">No image</div>
                    )}
                  </div>
                  <div className="item-details">
                    <h3>{item.name || 'Product'}</h3>
                    <p>Qty: {item.qty}</p>
                    <p>Unit price: ${item.price?.toFixed(2) ?? '0.00'}</p>
                    <p className="item-subtotal">Subtotal: ${(item.qty * item.price).toFixed(2)}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="empty-text">No products were captured with this order yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default OrderDetail
