import React, { useState, useEffect } from 'react'
import { Line, Doughnut, Bar, Pie } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js'
import './AnalyticsChart.css'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

function AnalyticsChart({ type = 'line', data, title, height = 300 }) {
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#e0e0e0',
          font: {
            family: "'Poppins', sans-serif",
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#d4af37',
        bodyColor: '#e0e0e0',
        borderColor: '#d4af37',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        display: true,
        grid: {
          color: 'rgba(212, 175, 55, 0.1)',
          drawBorder: false
        },
        ticks: {
          color: '#e0e0e0'
        }
      },
      x: {
        grid: {
          display: false,
          drawBorder: false
        },
        ticks: {
          color: '#e0e0e0'
        }
      }
    }
  }

  const chartConfig = {
    data: data,
    options: chartOptions
  }

  return (
    <div className="analytics-chart-container">
      <h3 className="chart-title">{title}</h3>
      <div className="chart-wrapper" style={{ height }}>
        {type === 'line' && <Line {...chartConfig} />}
        {type === 'bar' && <Bar {...chartConfig} />}
        {type === 'doughnut' && <Doughnut {...chartConfig} />}
        {type === 'pie' && <Pie {...chartConfig} />}
      </div>
    </div>
  )
}

export default AnalyticsChart
