import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { userAPI, getMediaUrl } from '../services/api'
import './Wishlist.css'

function Wishlist() {
  const { isAuthenticated } = useAuth()
  const { wishlistItems, removeFromWishlist, addToCart, setWishlistItems } = useCart()
  const [loading, setLoading] = useState(false)
  const [remoteLoaded, setRemoteLoaded] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || wishlistItems.length > 0 || remoteLoaded) return

    const fetchWishlist = async () => {
      setLoading(true)
      try {
        const res = await userAPI.getWishlist()
        if (Array.isArray(res.data.wishlistItems)) {
          setWishlistItems(res.data.wishlistItems)
        }
      } catch (err) {
        console.warn('Unable to load wishlist items', err)
      } finally {
        setLoading(false)
        setRemoteLoaded(true)
      }
    }

    fetchWishlist()
  }, [isAuthenticated, wishlistItems.length, remoteLoaded, setWishlistItems])

  if (loading) {
    return (
      <div className="wishlist-page">
        <div className="wishlist-empty">
          <h2>Loading your wishlist...</h2>
          <p>Please wait while we retrieve your saved favorites.</p>
        </div>
      </div>
    )
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="wishlist-page">
        <div className="wishlist-empty">
          <h2>Your wishlist is empty</h2>
          <p>Start adding favorites from the store and they will appear here.</p>
          <Link to="/products" className="wishlist-action-btn">
            Browse Products
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="wishlist-page">
      <div className="page-header">
        <h1>Your Wishlist</h1>
        <p>Review products you saved for later and move items to cart.</p>
      </div>

      <div className="wishlist-grid">
        {wishlistItems.map(product => {
          const id = product._id || product.id || product.product
          const image = getMediaUrl(product.image || product.images?.[0] || '/placeholder.png')
          const name = product.name || product.title || 'Unknown Product'
          const category = typeof product.category === 'object' ? product.category?.name : product.category || 'Furniture'
          const price = Number(product.price || product.salePrice || 0).toFixed(2)

          return (
            <div key={id} className="wishlist-card">
              <img src={image} alt={name} className="wishlist-image" />
              <div className="wishlist-details">
                <div>
                  <h3>{name}</h3>
                  <p className="wishlist-category">{category}</p>
                  <p className="wishlist-price">${price}</p>
                </div>
                <div className="wishlist-actions">
                  <button
                    className="wishlist-action-btn"
                    onClick={() => addToCart(product)}
                  >
                    Add to Cart
                  </button>
                  <button
                    className="wishlist-remove-btn"
                    onClick={() => removeFromWishlist(id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Wishlist
