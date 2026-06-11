export const seoConfig = {
  defaultTitle: 'Luxury Furniture - Premium Home Decor',
  defaultDescription: 'Discover exquisite luxury furniture collection. Premium quality, elegant design, worldwide shipping.',
  
  setPageMeta: (title, description, ogImage = null) => {
    // Update document title
    document.title = title || seoConfig.defaultTitle
    
    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute('content', description || seoConfig.defaultDescription)
    }
    
    // Update OG tags
    if (ogImage) {
      const ogImage_tag = document.querySelector('meta[property="og:image"]')
      if (ogImage_tag) {
        ogImage_tag.setAttribute('content', ogImage)
      }
    }
  },
  
  productStructuredData: (product) => {
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      'name': product.name,
      'description': product.description,
      'image': product.image,
      'offers': {
        '@type': 'Offer',
        'price': product.price,
        'priceCurrency': 'USD'
      }
    }
  }
}

export default seoConfig
