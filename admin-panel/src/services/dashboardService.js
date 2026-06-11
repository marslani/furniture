import { dashboardAPI } from './api'

export const getDashboardStats = async () => {
  try {
    const response = await dashboardAPI.getStats()
    return response.data
  } catch (error) {
    console.error('Failed to fetch stats:', error)
    throw error
  }
}

export const getRecentOrders = async () => {
  try {
    const response = await dashboardAPI.getRecentOrders()
    return response.data
  } catch (error) {
    console.error('Failed to fetch recent orders:', error)
    throw error
  }
}

export const getMonthlySales = async () => {
  try {
    const response = await dashboardAPI.getMonthlySales()
    return response.data
  } catch (error) {
    console.error('Failed to fetch monthly sales:', error)
    throw error
  }
}
