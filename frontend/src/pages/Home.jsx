import React, { useState, useEffect } from 'react'
import io from 'socket.io-client'
import HeroBanner from '../components/HeroBanner'
import ProductCard from '../components/ProductCard'
import { productAPI, SOCKET_URL } from '../services/api'
import './Home.css'

function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([])

  const load = async () => {
    try {
      const res = await productAPI.getAll({ page: 1, limit: 4 })
      setFeaturedProducts(res.data?.products || [])
    } catch (e) {
      console.error('Failed to load featured products', e)
    }
  }

  useEffect(() => {
    load()
    const socket = io(SOCKET_URL)
    socket.on('product-added', load)
    socket.on('product-deleted', load)
    return () => socket.disconnect()
  }, [])

  return (
    <div className="home-page">
      <HeroBanner />

      <section className="featured-section">
        <div className="section-container">
          <h2>Furniture Products</h2>
          

          <div className="products-grid">
            {featuredProducts.map(product => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home