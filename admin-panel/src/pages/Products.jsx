import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import io from 'socket.io-client'
import Modal from '../components/Modal'
import Loader from '../components/Loader'
import {
  fetchProducts,
  searchProductsAPI,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage
} from '../services/productService'
import { fetchCategories } from '../services/categoryService'
import { SOCKET_URL, API_BASE_URL, materialAPI } from '../services/api'
import './Products.css'

function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [pagination, setPagination] = useState({ page: 1, pages: 1 })
  const [categories, setCategories] = useState([])
  const [materials, setMaterials] = useState([])

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    oldPrice: '',
    discount: '',
    imageLink: '',
    category: '',
    material: '',
    stock: '',
    description: ''
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const buildImageUrl = (imagePath) => {
    if (!imagePath) return null
    if (imagePath.startsWith('http')) return imagePath
    const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`
    // If using Vite proxy, API_BASE_URL may be empty, so return the relative upload path.
    return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath
  }

  useEffect(() => {
    const searchQuery = searchParams.get('search')

    if (searchQuery) {
      loadSearchResults(searchQuery)
    } else {
      loadProducts()
    }
  }, [searchParams])

  // listen for product changes via socket
  useEffect(() => {
    const socket = io(SOCKET_URL)
    socket.on('product-added', () => loadProducts())
    socket.on('product-deleted', () => loadProducts())

    return () => {
      socket.disconnect()
    }
  }, [])

  // fetch categories and materials for dropdowns
  useEffect(() => {
    const fetch = async () => {
      try {
        const cats = await fetchCategories()
        setCategories(cats || [])
        
        const mats = await materialAPI.getAll()
        setMaterials(mats.data || [])
      } catch (e) {
        console.error('Failed to load categories/materials', e)
      }
    }
    fetch()
  }, [])

  const loadProducts = async () => {
    try {
      setLoading(true)
      const pageParam = parseInt(searchParams.get('page')) || 1
      const res = await fetchProducts({ page: pageParam })
      // res already contains the payload object ({ products, total, page, pages })
      const payload = res || {}
      const items = payload.products || []
      // use stock field directly
      setProducts(items.map(p => ({ ...p, stock: p.stock || 0 })))
      setPagination({ page: payload.page || 1, pages: payload.pages || 1 })
    } catch (error) {
      console.error('Failed to load products:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadSearchResults = async (query) => {
    try {
      setLoading(true)
      const pageParam = parseInt(searchParams.get('page')) || 1
      const res = await searchProductsAPI(query, { page: pageParam })
      const payload = res || {}
      const items = payload.products || []
      setProducts(items.map(p => ({ ...p, stock: p.stock || 0 })))
      setPagination({ page: payload.page || 1, pages: payload.pages || 1 })
    } catch (error) {
      console.error('Search failed:', error)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  const computeDiscountPercent = (priceVal, oldPriceVal) => {
    const p = parseFloat(priceVal) || 0
    const o = parseFloat(oldPriceVal) || 0
    if (!o || o <= p) return 0
    return Math.round((1 - p / o) * 100)
  }

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        name: product.name,
        price: product.price,
        oldPrice: product.oldPrice || '',
        discount: product.oldPrice ? String(computeDiscountPercent(product.price, product.oldPrice)) : '',
        imageLink: product.image || '',
        category: product.category,
        material: product.material || '',
        stock: product.stock || 0,
        description: product.description || ''
      })
      setImagePreview(buildImageUrl(product.image) || '')
      setImageFile(null)
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        price: '',
        oldPrice: '',
        discount: '',
        imageLink: '',
        category: '',
        material: '',
        stock: '',
        description: ''
      })
      setImageFile(null)
      setImagePreview('')
    }

    setShowModal(true)
  }
  const handleSaveProduct = async () => {
    try {
      let payload = { ...formData }
      // stock field is stored directly
      if (payload.stock !== undefined) {
        payload.stock = parseInt(payload.stock, 10) || 0
      }
      if (payload.price !== undefined) {
        payload.price = parseFloat(payload.price) || 0
      }
      if (payload.oldPrice !== undefined) {
        payload.oldPrice = payload.oldPrice === '' ? undefined : parseFloat(payload.oldPrice)
      }
      // remove transient discount field before sending
      if (payload.discount !== undefined) delete payload.discount
      // upload image if selected
      if (imageFile) {
        const uploadRes = await uploadProductImage(imageFile)
        payload.image = uploadRes.url
      } else if (formData.imageLink) {
        payload.image = formData.imageLink
      } else if (imagePreview && !editingProduct) {
        // if creating and no new file, nothing
      }

      if (editingProduct) {
        // sanitize optional ObjectId fields for update as well
        if (!payload.material) delete payload.material
        if (!payload.category) delete payload.category

        await updateProduct(editingProduct._id, payload)
      } else {
        // sanitize optional ObjectId fields so backend doesn't try to cast empty strings
        if (!payload.material) delete payload.material
        if (!payload.category) delete payload.category

        await createProduct(payload)
      }

      setShowModal(false)
      loadProducts()
    } catch (error) {
      console.error('Failed to save product:', error)
    }
  }

  const handleDeleteProduct = async (product) => {
    const confirmDelete = window.confirm('Are you sure you want to delete?')

    if (!confirmDelete) return

    try {
      await deleteProduct(product._id)
      loadProducts()
    } catch (error) {
      console.error('Failed to delete product:', error)
    }
  }

  const changePage = (newPage) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', newPage)
    setSearchParams(params)
  }

  const searchQuery = searchParams.get('search')

  if (loading) {
    return <Loader />
  }

  return (
      <div className="products-container">
        <div className="products-header">
          <div>
            <h2>Product Management</h2>
            {searchQuery && (
              <p className="search-info">
                Search Results for: "{searchQuery}"
              </p>
            )}
          </div>

          <button className="btn-primary" onClick={() => handleOpenModal()}>
            ➕ Add Product
          </button>
        </div>

        {products.length === 0 ? (
          <div className="empty-state">
            <p>No products found</p>
          </div>
        ) : (
          <>
            <div className="product-card-grid">
              {products.map(product => (
                <div key={product._id || product.id} className="product-card">
                  <div className="product-card-image">
                    {product.image ? (
                      <img src={buildImageUrl(product.image)} alt={product.name} />
                    ) : (
                      <div className="image-placeholder">No image</div>
                    )}
                  </div>

                  <div className="product-card-body">
                    <h3>{product.name}</h3>
                    <p className="product-category">{typeof product.category === 'object' ? product.category?.name : product.category || 'Uncategorized'}</p>
                    {product.material && <p className="product-material">{typeof product.material === 'object' ? product.material?.name : product.material}</p>}
                    <div className="product-price-row">
                      <p className="product-price">${Number(product.price || 0).toFixed(2)}</p>
                        {product.oldPrice && (
                          <>
                            <p className="product-old-price">${Number(product.oldPrice).toFixed(2)}</p>
                            {Number(product.oldPrice) > Number(product.price) && (
                              <span className="product-discount">
                                {Math.round((1 - Number(product.price) / Number(product.oldPrice)) * 100)}% OFF
                              </span>
                            )}
                          </>
                        )}
                    </div>
                    <p className="product-stock">Stock: {product.stock}</p>
                  </div>

                  <div className="product-card-actions">
                    <button className="action-btn edit" onClick={() => handleOpenModal(product)}>Edit</button>
                    <button className="action-btn delete" onClick={() => handleDeleteProduct(product)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
            {pagination.pages > 1 && (
              <div className="pagination-control">
                <button disabled={pagination.page <= 1} onClick={() => changePage(pagination.page - 1)}>
                  Prev
                </button>
                <span>
                  Page {pagination.page} of {pagination.pages}
                </span>
                <button disabled={pagination.page >= pagination.pages} onClick={() => changePage(pagination.page + 1)}>
                  Next
                </button>
              </div>
            )}
          </>
        )}

        <Modal
          isOpen={showModal}
          title={editingProduct ? 'Edit Product' : 'Add Product'}
          onClose={() => setShowModal(false)}
          onConfirm={handleSaveProduct}
          confirmText={editingProduct ? 'Update' : 'Add'}
        >
          <div className="form-group">
            <label>Product Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Price</label>
            <input
              type="text"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Old Price</label>
            <input
              type="text"
              value={formData.oldPrice}
              onChange={(e) =>
                setFormData({ ...formData, oldPrice: e.target.value, discount: String(computeDiscountPercent(formData.price, e.target.value)) })
              }
              placeholder="Optional: original price"
            />
            {/* live discount preview */}
            {(formData.oldPrice || formData.price) && (
              <small className="help-text">
                {computeDiscountPercent(formData.price, formData.oldPrice) > 0
                  ? `${computeDiscountPercent(formData.price, formData.oldPrice)}% OFF — Original: $${(parseFloat(formData.oldPrice)||0).toFixed(2)}`
                  : 'No discount calculated'}
              </small>
            )}
          </div>

          <div className="form-group">
            <label>Discount (%)</label>
            <input
              type="number"
              value={formData.discount}
              onChange={(e) => {
                const val = e.target.value
                if (!val || Number(val) <= 0) {
                  setFormData({ ...formData, discount: '', oldPrice: '' })
                  return
                }
                const d = parseFloat(val)
                const p = parseFloat(formData.price) || 0
                if (!p || d <= 0 || d >= 100) {
                  setFormData({ ...formData, discount: val })
                  return
                }
                const computedOld = p / (1 - d / 100)
                setFormData({ ...formData, discount: val, oldPrice: String(computedOld.toFixed(2)) })
              }}
              placeholder="e.g., 20"
            />
            <small className="help-text">Enter discount to auto-calc original price from current price.</small>
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>
                  {cat.name} {cat.color ? `(${cat.color})` : ''}
                </option>
              ))}
            </select>
            <small className="help-text">Add categories on the Categories page</small>
          </div>

          <div className="form-group">
            <label>Material</label>
            <select
              value={formData.material}
              onChange={(e) =>
                setFormData({ ...formData, material: e.target.value })
              }
            >
              <option value="">Select Material</option>
              {materials.map(mat => (
                <option key={mat._id} value={mat._id}>
                  {mat.name}
                </option>
              ))}
            </select>
            <small className="help-text">Add materials on the Categories page</small>
          </div>

          <div className="form-group">
            <label>Stock</label>
            <input
              type="number"
              value={formData.stock}
              onChange={(e) =>
                setFormData({ ...formData, stock: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows="4"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Image</label>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="preview"
                style={{ width: '100px', marginBottom: '8px' }}
              />
            )}
            <input
              type="text"
              placeholder="Image URL"
              value={formData.imageLink || ''}
              onChange={(e) => {
                setFormData({ ...formData, imageLink: e.target.value })
                setImagePreview(e.target.value)
                setImageFile(null)
              }}
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0]
                setImageFile(file)
                if (file) {
                  const reader = new FileReader()
                  reader.onload = (evt) => setImagePreview(evt.target.result)
                  reader.readAsDataURL(file)
                  setFormData({ ...formData, imageLink: '' })
                }
              }}
            />
          </div>
        </Modal>
      </div>
  )
}

export default Products