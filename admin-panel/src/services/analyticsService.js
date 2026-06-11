import api from './api'


export const getAnalyticsData = async () => {
  const response = await api.get('/api/analytics/dashboard')
  return response.data
}

export const getMonthlySalesChart = async () => {
  const response = await api.get('/api/analytics/monthly-sales')
  return response.data
}

export const getOrdersStatusChart = async () => {
  const response = await api.get('/api/analytics/orders-status')
  return response.data
}

export const getProductSalesChart = async () => {
  const response = await api.get('/api/analytics/product-sales')
  return response.data
}

export const getUserGrowthChart = async () => {
  const response = await api.get('/api/analytics/user-growth')
  return response.data
}

export const getRevenueBreakdown = async () => {
  const response = await api.get('/api/analytics/revenue-breakdown')
  return response.data
}

export const getTopProducts = async () => {
  try {
    const response = await api.get('/api/analytics/top-products')
    return response.data
  } catch (error) {
   
  }
}

export const getAnalyticsMetrics = async () => {
  try {
    const response = await api.get('/api/analytics/metrics')
    return response.data
  } catch (error) {
    return {
      conversionRate: '3.24%',
      avgOrderValue: '$1,240',
      cartAbandonment: '42.3%',
      repeatCustomers: '38.5%',
      avgSessionDuration: '4m 32s',
      bounceRate: '28.3%'
    }
  }
}

export const getDashboardAnalytics = getAnalyticsData

export default {
  getAnalyticsData,
  getDashboardAnalytics,
  getMonthlySalesChart,
  getOrdersStatusChart,
  getProductSalesChart,
  getUserGrowthChart,
  getRevenueBreakdown,
  getTopProducts,
  getAnalyticsMetrics
}
