import { productAPI } from './api'

export const fetchProducts = async (options = {}) => {
  try {
    const { page } = options
    const response = await productAPI.getAll(page ? { page } : undefined)
    return response.data
  } catch (error) {
    console.error('Failed to fetch products:', error)
    throw error
  }
}

// FIX: Added search functionality
export const searchProductsAPI = async (query, options = {}) => {
  try {
    if (!query || query.trim().length === 0) {
      return { data: { products: [] } }
    }
    const { page } = options
    const response = await productAPI.search(query, page ? { page } : undefined)
    return response.data
  } catch (error) {
    console.error('Failed to search products:', error)
    throw error
  }
}

export const createProduct = async (productData) => {
  try {
    const response = await productAPI.create(productData)
    return response.data
  } catch (error) {
    console.error('Failed to create product:', error)
    throw error
  }
}

export const updateProduct = async (id, productData) => {
  try {
    const response = await productAPI.update(id, productData)
    return response.data
  } catch (error) {
    console.error('Failed to update product:', error)
    throw error
  }
}

export const deleteProduct = async (id) => {
  try {
    const response = await productAPI.delete(id)
    return response.data
  } catch (error) {
    console.error('Failed to delete product:', error)
    throw error
  }
}

export const uploadProductImage = async (file) => {
  try {
    const formData = new FormData()
    formData.append('image', file)
    const response = await productAPI.upload(formData)
    return response.data
  } catch (error) {
    console.error('Failed to upload image:', error)
    throw error
  }
}
