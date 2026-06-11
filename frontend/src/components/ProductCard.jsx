import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ShoppingCart,
  Heart,
  Star,
  Eye,
  Sparkles
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { getMediaUrl } from '../services/api'
import './ProductCard.css'

function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addToCart, toggleWishlist, isWishlisted } = useCart()

  const productId = product?._id || product?.id
  const wishlisted = isWishlisted(productId)

  const category =
    product?.category?.name ||
    product?.category ||
    'Contemporary'

  const material =
    product?.material?.name ||
    product?.material ||
    'Italian Leather'

  const price = product?.price
    ? `$${product.price.toLocaleString()}`
    : 'Contact'

  const rating = product?.rating || 4.9

  const openProduct = () => {
    navigate(`/product/${productId}`)
  }

  const handleWishlist = (e) => {
    e.stopPropagation()
    toggleWishlist(product)
  }

  const handleCart = (e) => {
    e.stopPropagation()
    addToCart(product)
  }

  return (
    <article
      className="luxury-product-card"
      onClick={openProduct}
    >
      <div className="luxury-image-wrapper">

        <img
          src={getMediaUrl(product.image)}
          alt={product.name}
          className="luxury-product-image"
        />

        <div className="luxury-overlay" />

        <button
          className={`luxury-wishlist ${
            wishlisted ? 'active' : ''
          }`}
          onClick={handleWishlist}
        >
          <Heart size={18} />
        </button>

        <div className="luxury-hover-actions">
          <button
            className="luxury-cart-btn"
            onClick={handleCart}
          >
            <ShoppingCart size={18} />
            Add To Cart
          </button>

          <button
            className="luxury-view-btn"
            onClick={(e) => {
              e.stopPropagation()
              openProduct()
            }}
          >
            <Eye size={18} />
          </button>
        </div>

        <div className="luxury-card-content">

          <div className="luxury-category-row">
            <span>{category}</span>
            <span>•</span>
            <span>{material}</span>
          </div>

          <h3>{product.name}</h3>

          <div className="luxury-bottom-row">

            <div className="luxury-rating">
              <Star size={14} fill="currentColor" />
              {rating}
            </div>

            <div className="luxury-price">
              {price}
            </div>

          </div>

        </div>

        <div className="luxury-badge">
          <Sparkles size={12} />
          Premium
        </div>

      </div>
    </article>
  )
}

export default ProductCard