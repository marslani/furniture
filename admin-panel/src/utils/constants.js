export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api'

export const ORDER_STATUSES = {
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered'
}

export const PRODUCT_CATEGORIES = [
  'Sofas',
  'Chairs',
  'Tables',
  'Beds',
  'Cabinets',
  'Shelves',
  'Lamps',
  'Rugs',
  'Mirrors',
  'Decorative'
]

export const ORDER_STATUSES_COLORS = {
  Pending: '#FFA500',
  Processing: '#3498db',
  Shipped: '#d4af37',
  Delivered: '#2ecc71'
}

export const PAGINATION_LIMIT = 10

export default {
  API_BASE_URL,
  ORDER_STATUSES,
  PRODUCT_CATEGORIES,
  ORDER_STATUSES_COLORS,
  PAGINATION_LIMIT
}
