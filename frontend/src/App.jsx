import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import Header from './components/Header'

import Footer from './components/Footer'
import ChatWidget from './components/ChatWidget'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import './assets/styles/globals.css'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="app-container">
            <Header />
            <main className="main-content">
              <AppRoutes />
            </main>
            <ChatWidget />
            <Footer />
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
