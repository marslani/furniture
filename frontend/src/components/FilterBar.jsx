


import React, { useState, useEffect } from 'react'
import io from 'socket.io-client'
import {
  categoryAPI,
  colorAPI,
  materialAPI,
  SOCKET_URL
} from '../services/api'

import {
  FaCouch,
  FaPalette,
  FaGem,
  FaFilter,
  FaRedoAlt,
  FaDollarSign
} from 'react-icons/fa'

import './FilterBar.css'

function FilterBar({ onFilterChange }) {
  const [filters, setFilters] = useState({
    type: '',
    color: '',
    material: '',
    priceRange: [0, 1000000]
  })

  const [categories, setCategories] = useState([])
  const [colors, setColors] = useState([])
  const [materials, setMaterials] = useState([])

  useEffect(() => {
    const loadFiltersData = async () => {
      try {
        const [catsRes, colorsRes, matsRes] = await Promise.all([
          categoryAPI.getAll(),
          colorAPI.getAll(),
          materialAPI.getAll()
        ])

        setCategories(catsRes.data || [])
        setColors(colorsRes.data || [])
        setMaterials(matsRes.data || [])
      } catch (error) {
        console.error(error)
      }
    }

    loadFiltersData()

    const socket = io(SOCKET_URL)

    socket.on('category-added', (cat) => {
      setCategories(prev => [...prev, cat])
    })

    socket.on('material-added', (mat) => {
      setMaterials(prev => [...prev, mat])
    })

    socket.on('category-deleted', ({ id }) => {
      setCategories(prev =>
        prev.filter(item => item._id !== id)
      )
    })

    socket.on('material-deleted', ({ id }) => {
      setMaterials(prev =>
        prev.filter(item => item._id !== id)
      )
    })

    return () => socket.disconnect()
  }, [])

  const handleFilterChange = (key, value) => {
    const updatedFilters = {
      ...filters,
      [key]: value
    }

    setFilters(updatedFilters)
    onFilterChange(updatedFilters)
  }

  const resetFilters = () => {
    const reset = {
      type: '',
      color: '',
      material: '',
      priceRange: [0, 1000000]
    }

    setFilters(reset)
    onFilterChange(reset)
  }

  const activeFilters =
    Object.values(filters).filter(value =>
      Array.isArray(value)
        ? value[1] !== 1000000
        : value !== ''
    ).length

  return (
    <aside className="luxury-filter">

      <div className="filter-header">
        <FaFilter />
        <h3>Filters</h3>

        {activeFilters > 0 && (
          <span className="filter-count">
            {activeFilters}
          </span>
        )}
      </div>

      <div className="filter-section">
        <label>
          <FaCouch />
          Furniture Type
        </label>

        <select
          value={filters.type}
          onChange={(e) =>
            handleFilterChange(
              'type',
              e.target.value
            )
          }
        >
          <option value="">
            All Types
          </option>

          {categories.map(cat => (
            <option
              key={cat._id}
              value={cat.name.toLowerCase()}
            >
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-section">
        <label>
          <FaPalette />
          Color
        </label>

        <select
          value={filters.color}
          onChange={(e) =>
            handleFilterChange(
              'color',
              e.target.value
            )
          }
        >
          <option value="">
            All Colors
          </option>

          {colors.map(color => (
            <option
              key={color.value}
              value={color.value}
            >
              {color.label}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-section">
        <label>
          <FaGem />
          Material
        </label>

        <select
          value={filters.material}
          onChange={(e) =>
            handleFilterChange(
              'material',
              e.target.value
            )
          }
        >
          <option value="">
            All Materials
          </option>

          {materials.map(mat => (
            <option
              key={mat._id}
              value={mat.name.toLowerCase()}
            >
              {mat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-section">

        <label>
         
          Price Range
        </label>

        <div className="price-display">
          Rs. {filters.priceRange[1]}
        </div>

        <input
          type="range"
          min="0"
          max="1000000"
          value={filters.priceRange[1]}
          className="luxury-slider"
          onChange={(e) =>
            handleFilterChange(
              'priceRange',
              [0, Number(e.target.value)]
            )
          }
        />
      </div>

      <button
        className="reset-btn"
        onClick={resetFilters}
      >
        <FaRedoAlt />
        Reset Filters
      </button>

    </aside>
  )
}

export default FilterBar
