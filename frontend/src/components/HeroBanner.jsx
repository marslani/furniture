import React from 'react'
import { Link } from 'react-router-dom'
import './HeroBanner.css'
import img1 from '../assets/image/img1.jpg'

function HeroBanner() {
  return (
    <section className="hero-banner">
      <div
        className="hero-background"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(15,15,15,0.8) 0%, rgba(26,26,26,0.6) 50%, rgba(15,15,15,0.8) 100%), url(${img1})`
        }}
      >
        <div className="hero-overlay"></div>
      </div>

      <div className="hero-content">
        <h1 className="hero-title">Style Santurey</h1>
        <p className="hero-subtitle">Discover Timeless Elegance in Every Piece</p>
        <div className="hero-actions">
          <Link to="/products" className="hero-cta">
            Explore Collection
          </Link>
          <Link to="/ai-designer" className="hero-secondary-cta">
            AI Designer
          </Link>
        </div>
      </div>

     
    </section>
  )
}

export default HeroBanner
