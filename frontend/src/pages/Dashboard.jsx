import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Package, TrendingDown, ArrowLeftRight, Activity, AlertTriangle, RefreshCw, Eye } from 'lucide-react'
import { dashboardAPI } from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { PageLoader } from '../components/Loader'

export const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [recentActivity, setRecentActivity] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const { hasPermission } = useAuth()

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    
    try {
      const response = await dashboardAPI.getStats()
      const data = response.data
      
      setStats({
        totalItems: data.totalItems || 0,
        totalValue: data.totalValue || 0,
        lowStockCount: data.lowStockCount || 0,
        todayTransactions: data.todayTransactions || 0,
      })
      setRecentActivity(data.recentActivity || [])
      setLowStockItems(data.lowStockItems || [])
      setLastUpdated(new Date())
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
      if (isRefresh) setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => fetchDashboardData(), 30000)
    return () => clearInterval(interval)
  }, [fetchDashboardData])

  const handleRefresh = () => {
    fetchDashboardData(true)
  }

  if (loading) return <PageLoader />

  const statCards = [
    { 
      title: 'Total Inventory Items', 
      value: stats?.totalItems || 0, 
      icon: Package, 
      color: 'from-blue-400 to-blue-600',
      trend: 'Live',
      trendColor: 'text-green-400'
    },
    { 
      title: 'Inventory Value', 
      value: `$${(stats?.totalValue || 0).toLocaleString()}`, 
      icon: Activity, 
      color: 'from-green-400 to-green-600',
      trend: '+Actual',
      trendColor: 'text-green-400'
    },
    { 
      title: 'Low Stock Alerts', 
      value: stats?.lowStockCount || 0, 
      icon: AlertTriangle, 
      color: 'from-orange-400 to-orange-600',
      trend: stats?.lowStockCount > 0 ? 'Action Needed' : 'Healthy',
      trendColor: stats?.lowStockCount > 0 ? 'text-red-400' : 'text-green-400'
    },
    { 
      title: "Today's Transactions", 
      value: stats?.todayTransactions || 0, 
      icon: ArrowLeftRight, 
      color: 'from-purple-400 to-purple-600',
      trend: 'Today',
      trendColor: 'text-green-400'
    },
  ]

  return (
    <div className="page-container space-y-6">
      <div className="flex justify-between items-center">
        <div className="text-sm text-white/50">
          Last updated: {lastUpdated.toLocaleTimeString()}
        </div>
        <button 
          onClick={handleRefresh}
          disabled={refreshing}
          className="glass-button-secondary flex items-center gap-2 text-sm disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className="glass-card hover:scale-105 transition-transform duration-300">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white/60 text-sm mb-1">{card.title}</p>
                <h3 className="text-3xl font-bold">{card.value}</h3>
                <p className={`text-sm mt-2 ${card.trendColor}`}>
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
        {/* Recent Activity */}
        <div className="glass-card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Activity size={20} className="text-blue-400" />
              Recent Activity
            </h3>
            {/* ✅ FIXED: Added /dashboard prefix */}
            <Link 
              to="/dashboard/transactions" 
              className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              View All <Eye size={14} />
            </Link>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto glass-scrollbar">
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
                    <p className="text-sm text-white/60">
                      {activity.type === 'IN' ? 'Stock In' : 'Stock Out'} • {activity.quantity} units
                      {activity.receipt_number && <span className="ml-2 text-xs">({activity.receipt_number})</span>}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-white/40 block">
                      {new Date(activity.created_at).toLocaleTimeString()}
                    </span>
                    <span className="text-xs text-white/30">{activity.user_name}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="glass-card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <TrendingDown size={20} className="text-orange-400" />
              Low Stock Alerts
            </h3>
            {hasPermission('view_inventory') && (
              /* ✅ FIXED: Added /dashboard prefix */
              <Link 
                to="/dashboard/inventory" 
                className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                Manage Inventory <Eye size={14} />
              </Link>
            )}
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto glass-scrollbar">
            {lowStockItems.length === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle size={48} className="mx-auto mb-2 text-green-400" />
                <p className="text-white/60">All stock levels healthy</p>
              </div>
            ) : (
              lowStockItems.map((item, index) => (
                <div key={index} className="flex items-center gap-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400">
                    <Package size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-red-200">{item.name}</p>
                    <p className="text-sm text-red-300/60">
                      Only {item.quantity} units left (min: {item.min_stock_level}) • {item.location}
                    </p>
                  </div>
                  <span className="px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs font-bold">
                    LOW
                  </span>
                </div>
              ))
            )}
          </div>
          {lowStockItems.length > 0 && hasPermission('update_inventory') && (
            <div className="mt-4 pt-4 border-t border-white/10 text-center">
              {/* ✅ FIXED: Added /dashboard prefix */}
              <Link 
                to="/dashboard/inventory" 
                className="glass-button text-sm inline-flex items-center gap-2"
              >
                <Package size={14} />
                Restock Items
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}