import { userAPI } from './api'

export const fetchUsers = async () => {
  try {
    const response = await userAPI.getAll()
    return response.data
  } catch (error) {
    console.error('Failed to fetch users:', error)
    throw error
  }
}

export const getUserById = async (id) => {
  try {
    const response = await userAPI.getById(id)
    return response.data
  } catch (error) {
    console.error('Failed to fetch user:', error)
    throw error
  }
}

export const updateUser = async (id, userData) => {
  try {
    const response = await userAPI.updateUser(id, userData)
    return response.data
  } catch (error) {
    console.error('Failed to update user:', error)
    throw error
  }
}

export const deleteUser = async (id) => {
  try {
    const response = await userAPI.deleteUser(id)
    return response.data
  } catch (error) {
    console.error('Failed to delete user:', error)
    throw error
  }
}

export const blockUser = async (id) => {
  try {
    const response = await userAPI.blockUser(id)
    return response.data
  } catch (error) {
    console.error('Failed to block user:', error)
    throw error
  }
}
