import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from '../pages/Home'
import ProductList from '../pages/ProductList'
import Wishlist from '../pages/Wishlist'
import ProductDetail from '../pages/ProductDetail'
import CartPage from '../pages/CartPage'
import Checkout from '../pages/Checkout'
import Contact from '../pages/Contact'
import AiDesigner from '../pages/AiDesigner'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Account from '../pages/Account'
import Orders from '../pages/Orders'
import OrderDetail from '../pages/OrderDetail'


function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<ProductList />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/product/:id" element={<ProductDetail />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/account" element={<Account />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/orders/:id" element={<OrderDetail />} />
      <Route path="/order-detail/:id" element={<OrderDetail />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/ai-designer" element={<AiDesigner />} />
      <Route path="*" element={<div>404 - Page Not Found</div>} />
    </Routes>
  )
}

export default AppRoutes
