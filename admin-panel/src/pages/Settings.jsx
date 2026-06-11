import React, { useState, useEffect } from 'react'
import Loader from '../components/Loader'
import { fetchSettings, updateSettings } from '../services/settingsService'
import './Settings.css'

function Settings() {
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    storeName: '',
    contactEmail: '',
    phone: '',
    logoUrl: '',
    currency: '',
    taxPercent: '',
    shippingRates: ''
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateSettings(formData)
      // Optionally show toast success
      console.log('Settings saved')
    } catch (err) {
      console.error('Failed to save settings', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchSettings()
        setFormData({
          storeName: data.storeName || '',
          contactEmail: data.contactEmail || '',
          phone: data.phone || '',
          logoUrl: data.logoUrl || '',
          currency: data.currency || '',
          taxPercent: data.taxPercent || '',
          shippingRates: data.shippingRates || ''
        })
      } catch (err) {
        console.error('Failed to load settings', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return <Loader />
  }

  return (
      <div className="settings-container">
        <h2>Application Settings</h2>

        <form className="settings-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Site Name</label>
            <input
              type="text"
              name="siteName"
              value={formData.siteName}
              onChange={handleChange}
              placeholder="My Furniture Store"
            />
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="enableNotifications"
                checked={formData.enableNotifications}
                onChange={handleChange}
              />{' '}
              Enable email notifications
            </label>
          </div>

          <div className="form-group">
            <label>Items per page</label>
            <select
              name="itemsPerPage"
              value={formData.itemsPerPage}
              onChange={handleChange}
            >
              {[5, 10, 20, 50].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-primary">
            Save Changes
          </button>
        </form>
      </div>
  )
}

export default Settings
