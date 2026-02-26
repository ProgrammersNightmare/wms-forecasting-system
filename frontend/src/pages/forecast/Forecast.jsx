import { useEffect, useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { TrendingUp, Calendar, Package } from 'lucide-react'
import { forecastAPI } from '../../api/axios'
import { PageLoader } from '../../components/Loader'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export const Forecast = () => {
  const [forecastData, setForecastData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchForecast()
  }, [])

  const fetchForecast = async () => {
    try {
      const response = await forecastAPI.getForecast()
      setForecastData(response.data)
    } catch (error) {
      console.error('Failed to fetch forecast:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <PageLoader />

  // Mock data structure if API returns empty or for demonstration
  const mockData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    historical: [120, 135, 128, 142, 155, 148, 162, 175, 168, 182, 195, 188],
    forecast: [null, null, null, null, null, null, null, null, null, null, 195, 188, 205, 212, 225, 238, 245, 252],
    confidence: {
      upper: [200, 210, 230, 245, 260, 275],
      lower: [190, 200, 215, 225, 240, 250],
    },
  }

  const data = forecastData || mockData

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Historical Data',
        data: data.historical,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Forecast',
        data: data.forecast,
        borderColor: 'rgb(168, 85, 247)',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        borderDash: [5, 5],
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Confidence Upper',
        data: data.confidence?.upper,
        borderColor: 'rgba(168, 85, 247, 0.3)',
        backgroundColor: 'transparent',
        borderDash: [2, 2],
        pointRadius: 0,
        tension: 0.4,
      },
      {
        label: 'Confidence Lower',
        data: data.confidence?.lower,
        borderColor: 'rgba(168, 85, 247, 0.3)',
        backgroundColor: 'rgba(168, 85, 247, 0.05)',
        borderDash: [2, 2],
        pointRadius: 0,
        fill: '-1',
        tension: 0.4,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'rgba(255, 255, 255, 0.8)',
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: 'white',
        bodyColor: 'rgba(255, 255, 255, 0.8)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.6)',
        },
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.6)',
        },
      },
    },
  }

  return (
    <div className="page-container space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="text-purple-400" />
            <h3 className="text-lg font-semibold">Forecast Accuracy</h3>
          </div>
          <p className="text-3xl font-bold text-purple-400">94.2%</p>
          <p className="text-sm text-white/60">Based on last 6 months</p>
        </div>

        <div className="glass-card">
          <div className="flex items-center gap-3 mb-2">
            <Package className="text-blue-400" />
            <h3 className="text-lg font-semibold">Projected Demand</h3>
          </div>
          <p className="text-3xl font-bold text-blue-400">+15%</p>
          <p className="text-sm text-white/60">Next quarter estimate</p>
        </div>

        <div className="glass-card">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="text-green-400" />
            <h3 className="text-lg font-semibold">Forecast Period</h3>
          </div>
          <p className="text-3xl font-bold text-green-400">6 Months</p>
          <p className="text-sm text-white/60">Jan 2024 - Jun 2024</p>
        </div>
      </div>

      <div className="glass-card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-semibold">Demand Forecast</h3>
            <p className="text-white/60">Historical data and predictive analytics</p>
          </div>
          <select className="glass-input py-1.5 text-sm">
            <option>All Categories</option>
            <option>Electronics</option>
            <option>Clothing</option>
            <option>Food & Beverage</option>
          </select>
        </div>
        
        <div className="h-96">
          <Line data={chartData} options={options} />
        </div>
      </div>

      <div className="glass-card">
        <h3 className="text-xl font-semibold mb-4">Forecast Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h4 className="font-medium text-white/80">Key Trends</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li className="flex items-start gap-2">
                <span className="text-green-400">↑</span>
                Seasonal demand increase expected in Q2
              </li>
              <li className="flex items-start gap-2">
                <span className="text-yellow-400">→</span>
                Steady growth in electronics category
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-400">↓</span>
                Declining trend in seasonal items
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="font-medium text-white/80">Recommendations</h4>
            <ul className="space-y-2 text-sm text-white/60">
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                Increase safety stock for high-demand items
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                Review supplier lead times
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                Consider promotional activities for slow movers
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}