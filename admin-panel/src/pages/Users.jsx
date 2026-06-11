import React, { useState, useEffect } from 'react'
import Table from '../components/Table'
import Loader from '../components/Loader'
import { fetchUsers, deleteUser, blockUser } from '../services/userService'
import './Users.css'

function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const data = await fetchUsers()
      setUsers(data || [])
    } catch (error) {
      console.error('Failed to load users:', error)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (user) => {
    if (confirm('Are you sure?')) {
      try {
        await deleteUser(user.id)
        loadUsers()
      } catch (error) {
        console.error('Failed to delete user:', error)
      }
    }
  }

  const handleBlockUser = async (user) => {
    try {
      await blockUser(user.id)
      loadUsers()
    } catch (error) {
      console.error('Failed to block user:', error)
    }
  }

  if (loading) {
    return <Loader />
  }

  return (
      <div className="users-container">
        <div className="users-header">
          <h2>User Management</h2>
          <div className="users-stats">
            <span className="stat">Total Users: {users.length}</span>
            <span className="stat">Active: {users.filter(u => u.status === 'Active').length}</span>
          </div>
        </div>

        <Table
          columns={[
            { key: 'id', label: 'ID' },
            { key: 'name', label: 'Name' },
            { key: 'email', label: 'Email' },
            { key: 'orders', label: 'Orders' },
            { key: 'status', label: 'Status' }
          ]}
          data={users}
          onDelete={handleDeleteUser}
        />
      </div>
  )
}

export default Users
