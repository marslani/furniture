// ======================================================
// 📊 Style-Santurey Enterprise Analytics Module (2026)
// Fully Backend Driven - No Static Text
//  Premium UI Version
// ======================================================

import React, { useState, useEffect } from "react"
import AnalyticsChart from "../components/AnalyticsChart"
import Loader from "../components/Loader"
import {
  getDashboardAnalytics
} from "../services/analyticsService"
import "./Analytics.css"

// base URL same as service
const API_BASE_URL = import.meta.env.VITE_API_URL || ''

function Analytics() {

  // ================= STATE =================
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)

  // ================= LOAD DATA FROM BACKEND =================
  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await getDashboardAnalytics()
      setData(response)
    } catch (error) {
      console.error("Analytics Fetch Failed:", error)
    } finally {
      setLoading(false)
    }
  }

  // ================= EXPORT HANDLER =================
  const handleExport = (type) => {
    const url = API_BASE_URL ? `${API_BASE_URL}/analytics/export/${type}` : `/api/analytics/export/${type}`
    window.open(url, "_blank")
  }

  if (loading) return <Loader />

  return (
    <div className="analytics-container">

      {/* ================= HEADER ================= */}
      <div className="analytics-header">
        <h2>{data?.header?.title}</h2>
        <p>{data?.header?.description}</p>
      </div>

      {/* ================= METRICS ================= */}
      <div className="metrics-grid">
        {data?.metrics?.map((metric, index) => (
          <div key={index} className="metric-card">
            <div className="metric-icon">{metric.icon}</div>
            <div className="metric-content">
              <p className="metric-label">{metric.label}</p>
              <p className="metric-value">{metric.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ================= CHARTS ================= */}
      <div className="charts-grid">
        {data?.charts?.map((chart, index) => (
          <div key={index} className="chart-box">
            <AnalyticsChart
              type={chart.type}
              data={chart.data}
              title={chart.title}
              height={350}
            />
          </div>
        ))}
      </div>

      {/* ================= TOP PRODUCTS ================= */}
      <div className="top-products-section">
        <h3>{data?.topProducts?.title}</h3>

        <div className="products-table">
          <div className="table-header">
            {data?.topProducts?.columns?.map((col, i) => (
              <div key={i}>{col}</div>
            ))}
          </div>

          {data?.topProducts?.items?.map((product, index) => (
            <div key={product._id} className="table-row">
              <div>
                <span className="rank-badge">{index + 1}</span>
              </div>
              <div>{product.name}</div>
              <div>{product.sales}</div>
              <div>{product.revenue}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ================= EXPORT ================= */}
      <div className="export-section">
        <p>{data?.export?.title}</p>
        <div className="export-buttons">
          {data?.export?.buttons?.map((btn, index) => (
            <button
              key={index}
              onClick={() => handleExport(btn.type)}
              className="export-btn"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

    </div>
  )
}

export default Analytics