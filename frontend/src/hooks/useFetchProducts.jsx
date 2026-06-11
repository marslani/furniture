import { useState, useEffect } from 'react'
import { productAPI } from '../services/api'

export function useFetchProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProductsData = async () => {
    try {
      setLoading(true)
      // request first page with large limit to include all products by default
      const response = await productAPI.getAll({ page: 1, limit: 1000 })
      console.log('useFetchProducts fetched:', response.data)
      // API returns { products, total, page, pages }
      const data = response.data || {}
      setProducts(data.products || [])
    } catch (err) {
      setError(err.message)
      console.error('Failed to fetch products:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProductsData()
  }, [])

  return { products, loading, error, refresh: fetchProductsData }
}

export default useFetchProducts
