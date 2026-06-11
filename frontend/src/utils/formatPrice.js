export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(price)
}

export const formatPriceSimple = (price) => {
  return `$${price.toFixed(2)}`
}

export default formatPrice
