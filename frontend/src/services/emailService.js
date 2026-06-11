import api from './api'

export const emailService = {
  sendOrderConfirmation: async (orderData) => {
    try {
      const response = await api.post('/emails/order-confirmation', {
        to: 'sbuddies4@gmail.com',
        orderData
      })
      return response.data
    } catch (error) {
      console.error('Failed to send order confirmation email:', error)
      throw error
    }
  },

  sendContactMessage: async (messageData) => {
    try {
      const response = await api.post('/emails/contact', messageData)
      return response.data
    } catch (error) {
      console.error('Failed to send contact email:', error)
      throw error
    }
  },

  subscribeNewsletter: async (email) => {
    try {
      const response = await api.post('/emails/subscribe', { email })
      return response.data
    } catch (error) {
      console.error('Failed to subscribe to newsletter:', error)
      throw error
    }
  }
}

export default emailService
