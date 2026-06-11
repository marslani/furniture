export const formatCurrency = (amount) => {
  if (typeof amount === 'string') {
    return amount.startsWith('$') ? amount : `$${amount}`
  }
  return `$${Number(amount || 0).toFixed(2)}`
}

export const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const formatDateTime = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default {
  formatCurrency,
  formatDate,
  formatDateTime
}
