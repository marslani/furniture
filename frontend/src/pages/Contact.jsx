import React, { useState } from 'react'
import './Contact.css'

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Message sent:', formData)
    setFormData({ name: '', email: '', subject: '', message: '' })
  }

  return (
    <div className="contact-page">
      <div className="contact-header">
        <h1>Contact us</h1>
        <p>We'd love to hear from you. Send us a message!</p>
      </div>

      <div className="contact-container">
        <div className="contact-form-section">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name *</label>
              <input 
                type="text" 
                name="name" 
                required
                value={formData.name}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input 
                type="email" 
                name="email" 
                required
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label>Subject *</label>
              <input 
                type="text" 
                name="subject" 
                required
                value={formData.subject}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label>Message *</label>
              <textarea 
                name="message" 
                rows="6"
                required
                value={formData.message}
                onChange={handleInputChange}
              ></textarea>
            </div>

            <button type="submit" className="send-btn">Send Message</button>
          </form>
        </div>

        <div className="contact-info">
          <div className="info-block">
            <h3>🗺️  Location</h3>
            <p>Faisalabad<br />Faisalabad</p>
          </div>

          <div className="info-block">
            <h3>📞  Phone</h3>
            <p>(+92) 123 456789</p>
          </div>

          <div className="info-block">
            <h3>✉️ Email</h3>
            <p>faislabadii@gmail.com.com</p>
          </div>

          <div className="info-block">
            <h3>🕐 Hours</h3>
            <p>Monday - Friday: 9AM - 7PM<br />Saturday: 10AM - 4PM<br />Sunday: Closed</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
