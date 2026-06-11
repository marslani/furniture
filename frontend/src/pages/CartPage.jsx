import React from 'react'
import Cart from '../components/Cart'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import './CartPage.css'

function CartPage() {
  const { cartItems, removeFromCart, updateQuantity } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleCheckout = () => {
    if (isAuthenticated) {
      navigate('/checkout')
    } else {
      navigate('/register')
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="empty-cart-page">
        <div className="empty-message">
          <h2>Your Cart is Empty</h2>
          <p>Start shopping to add items to your cart</p>
          <Link to="/products" className="continue-shopping">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <Cart 
        items={cartItems} 
        onRemove={removeFromCart}
        onUpdateQuantity={updateQuantity}
        onCheckout={handleCheckout}
      />
      <div className="cart-actions">
        <Link to="/products" className="continue-btn">Continue Shopping</Link>
        {isAuthenticated ? (
          <Link to="/checkout" className="checkout-btn">Proceed to Checkout</Link>
        ) : (
          <Link to="/register" className="checkout-btn">Create Account to Checkout</Link>
        )}
      </div>
      {!isAuthenticated && (
        <div className="auth-warning">
          <p>
            To buy items, please create an account or login first. Your order will be saved after you sign in.
          </p>
        </div>
      )}
    </div>
  )
}

export default CartPage
