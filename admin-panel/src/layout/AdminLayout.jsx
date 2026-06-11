import React from 'react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import './AdminLayout.css'

function AdminLayout({ children }) {
  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <div className="content-area">
          {children}
        </div>
      </div>
    </div>
  )
}

export default AdminLayout
