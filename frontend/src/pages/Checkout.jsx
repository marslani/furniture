import React, { useState } from 'react'
import './Checkout.css'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { orderAPI } from '../services/api'
import { useNavigate, Link } from 'react-router-dom'

function Checkout() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  })
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [paymentReceipt, setPaymentReceipt] = useState(null)
  const [receiptPreview, setReceiptPreview] = useState(null)
  const [formError, setFormError] = useState(null)
  const { cartItems, clearCart } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handlePaymentMethodChange = (e) => {
    setPaymentMethod(e.target.value)
    setPaymentReceipt(null)
    setReceiptPreview(null)
  }

  const handleReceiptUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setPaymentReceipt(file)
      setReceiptPreview(URL.createObjectURL(file))
    } else {
      setPaymentReceipt(null)
      setReceiptPreview(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)

    if (!isAuthenticated) {
      setFormError('Please log in or create an account to place your order.')
      return
    }

    if (cartItems.length === 0) {
      setFormError('Your cart is empty. Add products before checking out.')
      return
    }

    if (paymentMethod !== 'card' && !paymentReceipt) {
      setFormError('Please upload your payment receipt after sending the transfer.')
      return
    }

    try {
      let receiptUrl = null
      if (paymentReceipt) {
        const formDataPayload = new FormData()
        formDataPayload.append('receipt', paymentReceipt)
        const uploadRes = await orderAPI.uploadReceipt(formDataPayload)
        receiptUrl = uploadRes?.data?.url || null
      }

      const orderData = {
        orderItems: cartItems.map(item => ({
          product: item.product || item._id || item.id,
          name: item.name,
          image: item.image,
          qty: Number(item.quantity || item.qty || 1),
          price: Number(item.price || 0)
        })),
        shippingAddress: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode
        },
        paymentMethod,
        paymentReceipt: receiptUrl,
        itemsPrice: cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
        taxPrice: 0,
        shippingPrice: 0,
        totalPrice: cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
      }
      const res = await orderAPI.create(orderData)
      clearCart()
      const orderId = res?.data?._id || res?.data?.id
      navigate(orderId ? `/orders/${orderId}` : '/orders')
    } catch (error) {
      console.error('Order submission failed:', error)
      const message = error.response?.data?.message ||
        error.response?.data?.errors?.map(err => err.msg).join(', ') ||
        'Order submission failed'
      setFormError(message)
    }
  }

  const OrderSummary = () => {
    const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
    const shipping = 0
    const tax = 0
    const total = subtotal + shipping + tax

    return (
      <div className="order-summary">
        <h3>Order Summary</h3>
        {cartItems.map(item => (
          <div className="summary-item" key={item._id || item.id}>
            <span>{item.name} × {item.quantity}</span>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <div className="summary-item">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="summary-item">
          <span>Shipping</span>
          <span>${shipping.toFixed(2)}</span>
        </div>
        <div className="summary-item">
          <span>Tax</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div className="summary-total">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>

      {!isAuthenticated && (
        <div className="checkout-notice">
          <p>
            You must have an account to complete your purchase. Please login or create an account to continue.
          </p>
          <div className="checkout-notice-actions">
            <Link to="/login" className="checkout-link">Login</Link>
            <Link to="/register" className="checkout-link">Create Account</Link>
          </div>
        </div>
      )}

      <div className="checkout-container">
        <div className="checkout-form-section">
          <form onSubmit={handleSubmit} className="checkout-form">
            {formError && (
              <div className="checkout-error">
                {formError}
              </div>
            )}
            <section className="form-section">
              <h2>Shipping Information</h2>
              
              <div className="form-group">
                <label>Full Name *</label>
                <input 
                  type="text" 
                  name="fullName" 
                  required
                  value={formData.fullName}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email *</label>
                  <input 
                    type="email" 
                    name="email" 
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input 
                    type="tel" 
                    name="phone" 
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Address *</label>
                <input 
                  type="text" 
                  name="address" 
                  required
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City *</label>
                  <input 
                    type="text" 
                    name="city" 
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Postal Code *</label>
                  <input 
                    type="text" 
                    name="postalCode" 
                    required
                    value={formData.postalCode}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </section>

            <section className="form-section">
              <h2>Payment Information</h2>
              <div className="form-group">
                <label>Payment Method *</label>
                <select
                  name="paymentMethod"
                  value={paymentMethod}
                  onChange={handlePaymentMethodChange}
                >
                  <option value="card">Card</option>
                  <option value="jazzcash">JazzCash</option>
                  <option value="easypaisa">Easy Paisa</option>
                  <option value="bank">Bank Transfer</option>
                </select>
              </div>

              {paymentMethod === 'card' && (
                <>
                  <div className="form-group">
                    <label>Card Number *</label>
                    <input 
                      type="text" 
                      name="cardNumber" 
                      placeholder="1234 5678 9012 3456"
                      required
                      value={formData.cardNumber}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date *</label>
                      <input 
                        type="text" 
                        name="expiryDate" 
                        placeholder="MM/YY"
                        required
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>CVV *</label>
                      <input 
                        type="text" 
                        name="cvv" 
                        placeholder="123"
                        required
                        value={formData.cvv}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </>
              )}

              {paymentMethod !== 'card' && (
                <>
                  <div className="payment-instructions">
                    <p>Please pay using one of these options and upload the screenshot below.</p>
                    <ul>
                      <li><strong>JazzCash:</strong> 123456789</li>
                      <li><strong>Easy Paisa:</strong> 987654321</li>
                      <li><strong>Bank Transfer:</strong> 11111111111111</li>
                    </ul>
                    <p><strong>Account Name:</strong> LUXE Furniture</p>
                  </div>

                  <div className="form-group">
                    <label>Upload Payment Screenshot *</label>
                    <div className="file-input-wrapper">
                      <input
                        id="paymentReceipt"
                        type="file"
                        accept="image/*"
                        onChange={handleReceiptUpload}
                        className="file-input"
                      />
                      <label htmlFor="paymentReceipt" className="file-label">Choose File</label>
                      <span className="file-name">{paymentReceipt ? paymentReceipt.name : 'No file chosen'}</span>
                      {paymentReceipt && (
                        <button
                          type="button"
                          className="remove-receipt-btn"
                          onClick={() => { setPaymentReceipt(null); setReceiptPreview(null); }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  {receiptPreview && (
                    <div className="receipt-preview">
                      <p>Screenshot Preview:</p>
                      <img src={receiptPreview} alt="Payment receipt preview" />
                    </div>
                  )}
                </>
              )}

            </section>

            <button
              type="submit"
              className="place-order-btn"
              disabled={!isAuthenticated || cartItems.length === 0}
            >
              {!isAuthenticated
                ? 'Login or Create Account to Order'
                : cartItems.length === 0
                  ? 'Your cart is empty'
                  : 'Place Order'
              }
            </button>
          </form>
        </div>

        <div className="checkout-sidebar">
          <OrderSummary />
        </div>
      </div>
    </div>
  )
}

export default Checkout
