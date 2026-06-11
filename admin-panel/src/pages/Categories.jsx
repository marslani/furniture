import React, { useState, useEffect } from 'react'
import io from 'socket.io-client'
import Loader from '../components/Loader'
import { fetchCategories, createCategory, deleteCategory } from '../services/categoryService'
import { materialAPI } from '../services/api'
import { SOCKET_URL } from '../services/api'
import './Categories.css'

function Categories() {
  const [categories, setCategories] = useState([])
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('')
  const [newMaterialName, setNewMaterialName] = useState('')
  const [newMaterialDesc, setNewMaterialDesc] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState(null)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('categories')

  const load = async () => {
    try {
      setLoading(true)
      const cats = await fetchCategories()
      setCategories(cats || [])
      
      const mats = await materialAPI.getAll()
      setMaterials(mats.data || [])
    } catch (e) {
      console.error('Failed to load data', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { 
    load()
    const socket = io(SOCKET_URL)
    socket.on('category-added', load)
    socket.on('category-deleted', load)
    socket.on('material-added', load)
    socket.on('material-deleted', load)
    return () => socket.disconnect()
  }, [])

  const handleAddCategory = async () => {
    if (!newName.trim()) return
    try {
      await createCategory(newName.trim(), newColor)
      setNewName('')
      setNewColor('')
      load()
    } catch (e) {
      setError(e.response?.data?.message || e.message)
    }
  }

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete category?')) return
    try {
      await deleteCategory(id)
      load()
    } catch (e) {
      console.error(e)
    }
  }

  const handleAddMaterial = async () => {
    if (!newMaterialName.trim()) return
    try {
      await materialAPI.create({
        name: newMaterialName.trim(),
        description: newMaterialDesc.trim(),
        category: selectedCategoryId || null
      })
      setNewMaterialName('')
      setNewMaterialDesc('')
      setSelectedCategoryId(null)
      load()
    } catch (e) {
      setError(e.response?.data?.message || e.message)
    }
  }

  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Delete material?')) return
    try {
      await materialAPI.delete(id)
      load()
    } catch (e) {
      console.error(e)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="categories-page">
      <h2>Manage Categories & Materials</h2>
      {error && <p className="error">{error}</p>}
      
      <div className="tabs">
        <button 
          className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          Categories
        </button>
        <button 
          className={`tab-btn ${activeTab === 'materials' ? 'active' : ''}`}
          onClick={() => setActiveTab('materials')}
        >
          Materials
        </button>
      </div>

      {activeTab === 'categories' && (
        <div className="tab-content">
          <div className="add-category">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New category name"
            />
            <input
              type="text"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              placeholder="Color (e.g. red or #ff0000)"
              style={{ marginLeft: '8px', width: '120px' }}
            />
            <span
              className="color-preview"
              style={{ backgroundColor: newColor || 'transparent', marginLeft: '8px' }}
            />
            <button onClick={handleAddCategory} className="btn-primary">
              Add Category
            </button>
          </div>
          <ul className="category-list">
            {categories.map(cat => (
              <li key={cat._id}>
                <span className="cat-swatch" style={{ backgroundColor: cat.color || '#000' }} />
                {cat.name} <em>({cat.color})</em>
                <button className="delete-btn" onClick={() => handleDeleteCategory(cat._id)}>
                  🗑️
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeTab === 'materials' && (
        <div className="tab-content">
          <div className="add-material">
            <input
              type="text"
              value={newMaterialName}
              onChange={(e) => setNewMaterialName(e.target.value)}
              placeholder="New material name"
            />
            <input
              type="text"
              value={newMaterialDesc}
              onChange={(e) => setNewMaterialDesc(e.target.value)}
              placeholder="Description (optional)"
              style={{ marginLeft: '8px', flex: 1 }}
            />
            <select
              value={selectedCategoryId || ''}
              onChange={(e) => setSelectedCategoryId(e.target.value || null)}
              style={{ marginLeft: '8px', width: '150px' }}
            >
              <option value="">No Category</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
            <button onClick={handleAddMaterial} className="btn-primary">
              Add Material
            </button>
          </div>
          <ul className="material-list">
            {materials.map(mat => (
              <li key={mat._id} className="material-item">
                <div>
                  <strong>{mat.name}</strong>
                  {mat.description && <p className="mat-desc">{mat.description}</p>}
                  {mat.category && <span className="mat-category">{typeof mat.category === 'object' ? mat.category.name : mat.category}</span>}
                </div>
                <button className="delete-btn" onClick={() => handleDeleteMaterial(mat._id)}>
                  🗑️
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default Categories
