export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

export const validatePassword = (password) => {
  return password && password.length >= 6
}

export const validateProductForm = (formData) => {
  const errors = {}
  
  if (!formData.name || formData.name.trim() === '') {
    errors.name = 'Product name is required'
  }
  
  if (!formData.price || formData.price === '') {
    errors.price = 'Price is required'
  }
  
  if (!formData.category || formData.category === '') {
    errors.category = 'Category is required'
  }
  
  if (!formData.stock || formData.stock === '') {
    errors.stock = 'Stock is required'
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

export default {
  validateEmail,
  validatePassword,
  validateProductForm
}
