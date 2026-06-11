import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import io from 'socket.io-client'
import FilterBar from '../components/FilterBar'
import ProductCard from '../components/ProductCard'
import useFetchProducts from '../hooks/useFetchProducts'
import { SOCKET_URL, categoryAPI } from '../services/api'
import './ProductList.css'

function ProductList() {
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [categoriesMap, setCategoriesMap] = useState({})
  const location = useLocation()

  // use hook to load from API
  const { products: fetchedProducts, loading, refresh } = useFetchProducts()

  // load category color map - now unnecessary since categories are populated
  // keeping for backwards compatibility with any filters
  useEffect(() => {
    const loadCats = async () => {
      try {
        const res = await categoryAPI.getAll()
        const map = {}
        (res.data || []).forEach(c => { map[c.name.toLowerCase()] = c.color })
        setCategoriesMap(map)
      } catch (e) {
        console.error('Failed to fetch categories for color mapping', e)
      }
    }
    loadCats()
  }, [])

  useEffect(() => {
    console.log('ProductList fetchedProducts:', fetchedProducts)
    if (fetchedProducts) {
      setProducts(fetchedProducts)
      const params = new URLSearchParams(location.search)
      const query = params.get('search')?.toLowerCase().trim() || ''
      let filtered = fetchedProducts

      if (query) {
        filtered = filtered.filter(product => {
          const categoryName = typeof product.category === 'object' ? product.category?.name : product.category
          const content = `${product.name} ${categoryName || ''} ${product.description || ''}`.toLowerCase()
          return content.includes(query)
        })
      }

      setFilteredProducts(filtered)
    }
  }, [fetchedProducts, location.search])

  // realtime sync when product list changes
  useEffect(() => {
    const socket = io(SOCKET_URL)
    socket.on('product-added', refresh)
    socket.on('product-deleted', refresh)
    return () => socket.disconnect()
  }, [refresh])

  if (loading) {
    return <div className="loading-placeholder">Loading products...</div>
  }

  const handleFilterChange = (filters) => {
    const params = new URLSearchParams(location.search)
    const query = params.get('search')?.toLowerCase().trim() || ''
    let filtered = products

    if (filters.type) {
      filtered = filtered.filter(p => {
        const categoryName = typeof p.category === 'object' ? p.category?.name : p.category
        return categoryName?.toLowerCase() === filters.type.toLowerCase()
      })
    }

    if (filters.priceRange) {
      filtered = filtered.filter(p => p.price <= filters.priceRange[1])
    }

    if (query) {
      filtered = filtered.filter(product => {
        const categoryName = typeof product.category === 'object' ? product.category?.name : product.category
        const content = `${product.name} ${categoryName || ''} ${product.description || ''}`.toLowerCase()
        return content.includes(query)
      })
    }

    setFilteredProducts(filtered)
  }

  return (
    <div className="product-list-page">
      <div className="page-header">
        <h1>Our Collection</h1>
        <p>Discover our premium furniture selection</p>
      </div>

      <div className="products-container">
        <FilterBar onFilterChange={handleFilterChange} />
        
        <div className="products-content">
          <div className="products-count">
            Showing {filteredProducts.length} products
          </div>
          <div className="products-grid-large">
            {filteredProducts.map(product => (
              <ProductCard 
                key={product._id || product.id} 
                product={product} 
                categoryColor={typeof product.category === 'object' ? product.category?.color : categoriesMap[product.category?.toLowerCase()]} 
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductList
