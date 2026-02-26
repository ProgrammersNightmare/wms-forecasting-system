import { useEffect, useState } from 'react'
import { Package, TrendingDown, ArrowLeftRight, Activity, AlertTriangle } from 'lucide-react'
import { inventoryAPI, transactionAPI } from '../api/axios'
import { PageLoader } from '../components/Loader'

export const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [inventoryRes, lowStockRes, transactionsRes] = await Promise.all([
        inventoryAPI.getAll(),
        inventoryAPI.getLowStock(),
        transactionAPI.getAll(),
      ])

      const inventory = inventoryRes.data
      const lowStock = lowStockRes.data
      const transactions = transactionsRes.data

      const totalValue = inventory.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)
      const todayTransactions = transactions.filter(t => {
        const tDate = new Date(t.created_at).toDateString()
        return tDate === new Date().toDateString()
      })

      setStats({
        totalItems: inventory.length,
        totalValue,
        lowStockCount: lowStock.length,
        todayTransactions: todayTransactions.length,
      })

      setRecentActivity(transactions.slice(0, 5))
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <PageLoader />

  const statCards = [
    { 
      title: 'Total Inventory Items', 
      value: stats?.totalItems || 0, 
      icon: Package, 
      color: 'from-blue-400 to-blue-600',
      trend: '+12%'
    },
    { 
      title: 'Inventory Value', 
      value: `$${(stats?.totalValue || 0).toLocaleString()}`, 
      icon: Activity, 
      color: 'from-green-400 to-green-600',
      trend: '+8%'
    },
    { 
      title: 'Low Stock Alerts', 
      value: stats?.lowStockCount || 0, 
      icon: AlertTriangle, 
      color: 'from-orange-400 to-orange-600',
      trend: 'Critical'
    },
    { 
      title: "Today's Transactions", 
      value: stats?.todayTransactions || 0, 
      icon: ArrowLeftRight, 
      color: 'from-purple-400 to-purple-600',
      trend: '+5'
    },
  ]

  return (
    <div className="page-container space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className="glass-card hover:scale-105 transition-transform duration-300">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white/60 text-sm mb-1">{card.title}</p>
                <h3 className="text-3xl font-bold">{card.value}</h3>
                <p className={`text-sm mt-2 ${card.trend === 'Critical' ? 'text-red-400' : 'text-green-400'}`}>
                  {card.trend}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg`}>
                <card.icon size={24} className="text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Activity size={20} className="text-blue-400" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {recentActivity.length === 0 ? (
              <p className="text-white/50 text-center py-8">No recent activity</p>
            ) : (
              recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-4 p-3 rounded-lg bg-glass-100 border border-white/10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    activity.type === 'IN' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    <ArrowLeftRight size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{activity.item_name}</p>
                    <p className="text-sm text-white/60">{activity.type === 'IN' ? 'Stock In' : 'Stock Out'} • {activity.quantity} units</p>
                  </div>
                  <span className="text-sm text-white/40">
                    {new Date(activity.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-card">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingDown size={20} className="text-orange-400" />
            Low Stock Alerts
          </h3>
          <div className="space-y-3">
            {stats?.lowStockCount === 0 ? (
              <p className="text-white/50 text-center py-8">All stock levels healthy</p>
            ) : (
              <div className="text-white/60 text-center py-8">
                <AlertTriangle size={48} className="mx-auto mb-2 text-orange-400" />
                <p>{stats?.lowStockCount} items need attention</p>
                <a href="/inventory" className="text-blue-400 hover:underline mt-2 inline-block">View Inventory</a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}