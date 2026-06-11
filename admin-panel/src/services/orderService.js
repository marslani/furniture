import { orderAPI } from './api'

export const fetchOrders = async () => {
  try {
    const response = await orderAPI.getAll()
    return response.data
  } catch (error) {
    console.error('Failed to fetch orders:', error)
    throw error
  }
}

export const getOrderById = async (id) => {
  try {
    const response = await orderAPI.getById(id)
    return response.data
  } catch (error) {
    console.error('Failed to fetch order:', error)
    throw error
  }
}

export const updateOrderStatus = async (id, payload) => {
  try {
    const response = await orderAPI.updateStatus(id, payload)
    return response.data
  } catch (error) {
    console.error('Failed to update order status:', error)
    throw error
  }
}

export const sendOrderNotification = async (id) => {
  try {
    const response = await orderAPI.sendNotification(id)
    return response.data
  } catch (error) {
    console.error('Failed to send notification:', error)
    throw error
  }
}

export const deleteOrder = async (id) => {
  try {
    const response = await orderAPI.delete(id)
    return response.data
  } catch (error) {
    console.error('Failed to delete order:', error)
    throw error
  }
}
