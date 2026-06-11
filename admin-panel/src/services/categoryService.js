import api from './api'

export const fetchCategories = async () => {
  try {
    const response = await api.get('/api/categories')
    return response.data
  } catch (error) {
    console.error('Failed to fetch categories:', error)
    throw error
  }
}

export const createCategory = async (name, color = '#000000') => {
  try {
    const response = await api.post('/api/categories', { name, color })
    return response.data
  } catch (error) {
    console.error('Failed to create category:', error)
    throw error
  }
}

export const deleteCategory = async (id) => {
  try {
    const response = await api.delete(`/api/categories/${id}`)
    return response.data
  } catch (error) {
    console.error('Failed to delete category:', error)
    throw error
  }
}

export default { fetchCategories, createCategory, deleteCategory }
