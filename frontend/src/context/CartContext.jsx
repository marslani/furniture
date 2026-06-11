import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { userAPI } from '../services/api'

const CartContext = createContext()

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const [cartItems, setCartItems] = useState(() => {
    if (typeof window === 'undefined') return []
    try {
      return JSON.parse(window.localStorage.getItem('cartItems')) || []
    } catch {
      return []
    }
  })
  const [wishlistItems, setWishlistItems] = useState(() => {
    if (typeof window === 'undefined') return []
    try {
      return JSON.parse(window.localStorage.getItem('wishlistItems')) || []
    } catch {
      return []
    }
  })

  const cartSyncFirstRun = useRef(true)
  const wishlistSyncFirstRun = useRef(true)

  useEffect(() => {
    window.localStorage.setItem('cartItems', JSON.stringify(cartItems))
  }, [cartItems])

  useEffect(() => {
    window.localStorage.setItem('wishlistItems', JSON.stringify(wishlistItems))
  }, [wishlistItems])

  const normalizeItemId = (item) => {
    const id = item?.id ?? item?._id ?? item?.product?._id ?? item?.product?.id ?? item?.product
    return typeof id === 'object' && id !== null && typeof id.toString === 'function' ? id.toString() : id
  }

  const normalizeItems = (items) => {
    return items.map((item) => ({
      ...item,
      id: normalizeItemId(item)
    }))
  }

  useEffect(() => {
    if (!isAuthenticated || authLoading) return

    const loadRemoteData = async () => {
      try {
        const [cartRes, wishlistRes] = await Promise.all([
          userAPI.getCart(),
          userAPI.getWishlist()
        ])

        if (Array.isArray(cartRes.data.cartItems) && cartRes.data.cartItems.length > 0) {
          setCartItems(normalizeItems(cartRes.data.cartItems))
        } else if (cartItems.length > 0) {
          await userAPI.updateCart(cartItems)
        }

        if (Array.isArray(wishlistRes.data.wishlistItems) && wishlistRes.data.wishlistItems.length > 0) {
          setWishlistItems(normalizeItems(wishlistRes.data.wishlistItems))
        } else if (wishlistItems.length > 0) {
          await userAPI.updateWishlist(wishlistItems)
        }
      } catch (err) {
        console.warn('Unable to sync cart/wishlist from server', err)
      }
    }

    loadRemoteData()
  }, [isAuthenticated, authLoading])

  useEffect(() => {
    if (!isAuthenticated || authLoading) return
    if (cartSyncFirstRun.current) {
      cartSyncFirstRun.current = false
      return
    }

    userAPI.updateCart(cartItems).catch((err) => {
      console.warn('Unable to save cart to server', err)
    })
  }, [cartItems, isAuthenticated, authLoading])

  useEffect(() => {
    if (!isAuthenticated || authLoading) return
    if (wishlistSyncFirstRun.current) {
      wishlistSyncFirstRun.current = false
      return
    }

    userAPI.updateWishlist(wishlistItems).catch((err) => {
      console.warn('Unable to save wishlist to server', err)
    })
  }, [wishlistItems, isAuthenticated, authLoading])

  const addToCart = (product) => {
    const productId = product._id || product.id
    const requestedQuantity = product.quantity || 1
    const stockLimit = product.stock ?? Infinity

    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === productId)
      if (existingItem) {
        const nextQuantity = Math.min(existingItem.quantity + requestedQuantity, existingItem.stock ?? stockLimit)
        if (existingItem.quantity >= (existingItem.stock ?? stockLimit)) {
          window.alert('You have reached the maximum available stock for this product.')
          return prev
        }
        if (existingItem.quantity + requestedQuantity > (existingItem.stock ?? stockLimit)) {
          window.alert('Quantity adjusted to available stock.')
        }
        return prev.map(item =>
          item.id === productId
            ? { ...item, quantity: nextQuantity }
            : item
        )
      }

      const quantity = Math.min(requestedQuantity, stockLimit)
      if (quantity <= 0) {
        window.alert('This product is out of stock.')
        return prev
      }

      return [...prev, {
        id: productId,
        product: productId,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: stockLimit,
        quantity
      }]
    })
  }

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId))
  }

  const updateQuantity = (productId, quantity) => {
    setCartItems(prev =>
      prev.flatMap(item => {
        if (item.id !== productId) return item
        if (quantity <= 0) {
          return []
        }
        const maxStock = item.stock ?? Infinity
        if (quantity > maxStock) {
          window.alert('You cannot order more than available stock.')
          return { ...item, quantity: maxStock }
        }
        return { ...item, quantity }
      })
    )
  }

  const clearCart = () => {
    setCartItems([])
  }

  const addToWishlist = (product) => {
    const productId = product._id || product.id
    setWishlistItems(prev => {
      if (prev.some(item => item.id === productId)) return prev
      return [...prev, {
        id: productId,
        product: productId,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock ?? 0,
        addedAt: new Date().toISOString()
      }]
    })
  }

  const removeFromWishlist = (productId) => {
    setWishlistItems(prev => prev.filter(item => normalizeItemId(item) !== productId))
  }

  const toggleWishlist = (product) => {
    const productId = product._id || product.id || product.product
    if (wishlistItems.some(item => normalizeItemId(item) === productId)) {
      removeFromWishlist(productId)
    } else {
      addToWishlist(product)
    }
  }

  const isWishlisted = (productId) => wishlistItems.some(item => normalizeItemId(item) === productId)

  return (
    <CartContext.Provider value={{
      cartItems,
      wishlistItems,
      setWishlistItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isWishlisted
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
