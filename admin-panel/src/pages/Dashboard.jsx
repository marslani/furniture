import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import CardStats from '../components/CardStats'
import ChartCard from '../components/ChartCard'
import AnalyticsChart from '../components/AnalyticsChart'
import Loader from '../components/Loader'
import { getDashboardStats, getMonthlySales } from '../services/dashboardService'
import './Dashboard.css'

function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [monthlySales, setMonthlySales] = useState([])
  const navigate = useNavigate()

  const chartData = {
    labels: monthlySales.map(item => item._id),
    datasets: [
      {
        label: 'Monthly Sales',
        data: monthlySales.map(item => item.total),
        borderColor: '#d4af37',
        backgroundColor: 'rgba(212, 175, 55, 0.25)',
        pointBackgroundColor: '#ffd166',
        pointBorderColor: '#ffc857',
        fill: true,
        tension: 0.3
      }
    ]
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsData = await getDashboardStats()
        const salesData = await getMonthlySales()

        setStats({
          ...statsData,
          totalSales: statsData.totalSales ?? statsData.totalRevenue
        })
        setMonthlySales(salesData)
      } catch (error) {
        console.error('Failed to load dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return <Loader />
  }

  return (
      <div className="dashboard-container">
        <div className="dashboard-grid">
            <CardStats 
            title="Total Sales" 
            value={stats?.totalSales} 
            icon="💰"
            trend={{ positive: true, value: 12.5 }}
            onClick={() => navigate('/analytics')}
          />
          <CardStats 
            title="Total Orders" 
            value={stats?.totalOrders} 
            icon="📦"
            trend={{ positive: true, value: 8.2 }}
            onClick={() => navigate('/orders')}
          />
          <CardStats 
            title="Total Products" 
            value={stats?.totalProducts} 
            icon="🛍️"
            trend={{ positive: false, value: 2.1 }}
            onClick={() => navigate('/products')}
          />
          <CardStats 
            title="Total Users" 
            value={stats?.totalUsers} 
            icon="👥"
            trend={{ positive: true, value: 15.3 }}
            onClick={() => navigate('/users')}
          />
        </div>

        <div className="dashboard-charts">
          <ChartCard title="Monthly Sales">
            <AnalyticsChart type="line" data={chartData} title="Monthly Sales" height={320} />
          </ChartCard>
        </div>

      </div>
  )
}

export default Dashboard
