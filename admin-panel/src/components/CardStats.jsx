import React from 'react'
import './CardStats.css'

function CardStats({ title, value, icon, trend, color = 'gold', onClick }) {
  // optionally make the whole card clickable by passing an onClick handler
  const clickableClass = onClick ? 'clickable' : ''

  return (
    <div
      className={`stats-card stats-card-${color} ${clickableClass}`}
      onClick={onClick}
    >
      <div className="stats-icon">{icon}</div>
      <div className="stats-content">
        <p className="stats-label">{title}</p>
        <h3 className="stats-value">{value}</h3>
        {trend && (
          <span className={`stats-trend ${trend.positive ? 'positive' : 'negative'}`}>
            {trend.positive ? '📈' : '📉'} {trend.value}%
          </span>
        )}
      </div>
    </div>
  )
}

export default CardStats
