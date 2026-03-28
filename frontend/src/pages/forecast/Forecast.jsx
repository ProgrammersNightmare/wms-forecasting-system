import { useEffect, useState, useCallback } from 'react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Line
} from 'recharts'
import {
  TrendingUp,
  Package,
  AlertTriangle,
  ChevronDown,
  Plus,
  X,
  RefreshCw,
  Calendar,
  Store,
  BarChart3,
  Tag
} from 'lucide-react'
import { forecastAPI, inventoryAPI } from '../../api/axios'
import { PageLoader } from '../../components/Loader'

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316']

// Metric Card Component
const MetricCard = ({ title, value, subtitle, icon: Icon, color, trend, trendValue }) => (
  <div className="glass-card p-6 relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
    <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity`}>
      <Icon size={80} className={`text-${color}-400`} />
    </div>
    <div className="relative z-10">
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg bg-${color}-500/20`}>
          <Icon size={24} className={`text-${color}-400`} />
        </div>
        <span className="text-white/60 text-sm font-medium">{title}</span>
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="flex items-center gap-2">
        {trend && (
          <span className={`text-sm font-bold ${trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}
          </span>
        )}
        <span className="text-white/50 text-sm">{subtitle}</span>
      </div>
    </div>
  </div>
)

// View Toggle Component
const ViewToggle = ({ currentView, onChange }) => (
  <div className="flex bg-slate-800/50 rounded-lg p-1 border border-white/10">
    {['monthly', 'quarterly', 'yearly'].map((view) => (
      <button
        key={view}
        onClick={() => onChange(view)}
        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
          currentView === view 
            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
            : 'text-white/60 hover:text-white hover:bg-white/5'
        }`}
      >
        {view.charAt(0).toUpperCase() + view.slice(1)}
      </button>
    ))}
  </div>
)

// Product Forecast Card Component
const ProductForecastCard = ({ productId, onRemove, viewType, storeId }) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const fetchForecast = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    setError(null)
    try {
      const response = await forecastAPI.getProductForecast(productId, {
        params: {
          view_type: viewType,
          store_id: storeId
        }
      })
      console.log(`Forecast data received for ${viewType}:`, response.data)
      setData(response.data)
    } catch (error) {
      console.error('Failed to fetch forecast:', error)
      setError(error.response?.data?.message || 'Failed to load forecast')
    } finally {
      setLoading(false)
      if (isRefresh) setRefreshing(false)
    }
  }, [productId, viewType, storeId])

  useEffect(() => {
    fetchForecast()
  }, [fetchForecast])

  if (loading) {
    return (
      <div className="glass-card p-8 flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="glass-card p-8 text-center">
        <AlertTriangle size={48} className="mx-auto mb-4 text-red-400" />
        <p className="text-red-400 font-medium">{error}</p>
        <button 
          onClick={() => fetchForecast(true)}
          className="mt-4 text-blue-400 hover:text-blue-300 text-sm"
        >
          Try Again
        </button>
      </div>
    )
  }
  
  if (!data) return null

  const historical = data.historical || { labels: [], data: [] }
  const forecast = data.forecast || { labels: [], predictions: [], confidence: { upper: [], lower: [] } }
  const insights = data.insights || {}
  const product = data.product || {}

  if (!historical.labels || !forecast.labels) {
    return (
      <div className="glass-card p-8 text-center">
        <AlertTriangle size={48} className="mx-auto mb-4 text-yellow-400" />
        <p className="text-white/60">Incomplete forecast data received</p>
      </div>
    )
  }

  // Prepare chart data
  const chartData = []
  
  historical.labels.forEach((label, i) => {
    chartData.push({
      name: label,
      historical: historical.data[i] || 0,
      forecast: null,
      upper: null,
      lower: null,
      type: 'historical'
    })
  })
  
  forecast.labels.forEach((label, i) => {
    chartData.push({
      name: label,
      historical: null,
      forecast: forecast.predictions[i] || 0,
      upper: forecast.confidence?.upper?.[i] || null,
      lower: forecast.confidence?.lower?.[i] || null,
      type: 'forecast'
    })
  })

  const totalForecast = forecast.predictions?.reduce((a, b) => a + (b || 0), 0) || 0
  const avgDemand = forecast.predictions?.length > 0 
    ? Math.round(totalForecast / forecast.predictions.length) 
    : 0

  const getXAxisConfig = () => {
    if (viewType === 'monthly') {
      return { angle: -45, textAnchor: 'end', height: 60, fontSize: 10, interval: 2 }
    } else if (viewType === 'quarterly') {
      return { angle: 0, textAnchor: 'middle', height: 30, fontSize: 11, interval: 1 }
    } else {
      return { angle: 0, textAnchor: 'middle', height: 30, fontSize: 12, interval: 0 }
    }
  }

  const xAxisConfig = getXAxisConfig()
  const chartHeight = viewType === 'monthly' ? 400 : 350

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-white/10 rounded-lg p-3 shadow-xl">
          <p className="text-white font-medium mb-2">{label}</p>
          {payload.map((entry, index) => (
            entry.value !== null && entry.value !== 0 && (
              <p key={index} className="text-sm" style={{ color: entry.color }}>
                {entry.name}: {entry.value.toLocaleString()}
              </p>
            )
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="glass-card mb-6 relative group">
      {refreshing && (
        <div className="absolute top-4 right-4 z-10">
          <RefreshCw size={16} className="animate-spin text-blue-400" />
        </div>
      )}
      
      {/* Header */}
      <div className="flex justify-between items-start mb-6 pb-4 border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            insights.status === 'critical' ? 'bg-red-500/20' :
            insights.status === 'warning' ? 'bg-yellow-500/20' : 'bg-green-500/20'
          }`}>
            <Package size={24} className={
              insights.status === 'critical' ? 'text-red-400' :
              insights.status === 'warning' ? 'text-yellow-400' : 'text-green-400'
            } />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">{product.name || 'Unknown Product'}</h3>
            <p className="text-sm text-white/50">
              SKU: {product.sku || 'N/A'} • Current Stock: {product.current_stock || 0} units
              {product.category && <span className="text-blue-400 ml-2">• {product.category}</span>}
              {storeId && storeId !== 'all' && (
                <span className="text-purple-400 ml-2">• Store: {storeId}</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchForecast(true)}
            className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-400 transition-colors"
            title="Refresh forecast"
          >
            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
          </button>
          {onRemove && (
            <button 
              onClick={() => onRemove(productId)}
              className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
              title="Remove from forecast"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
          <p className="text-white/50 text-xs mb-1">
            {viewType === 'yearly' ? '2025-2028 Total' : 'Total Demand'}
          </p>
          <p className="text-2xl font-bold text-blue-400">{totalForecast.toLocaleString()}</p>
          <p className="text-xs text-white/30 mt-1">units</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
          <p className="text-white/50 text-xs mb-1">
            Avg {viewType === 'yearly' ? 'Yearly' : viewType === 'quarterly' ? 'Quarterly' : 'Monthly'} Demand
          </p>
          <p className="text-2xl font-bold text-purple-400">{avgDemand.toLocaleString()}</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
          <p className="text-white/50 text-xs mb-1">Stockout Period</p>
          <p className={`text-2xl font-bold ${
            insights.stockout_period && insights.stockout_period <= 3 ? 'text-red-400' : 
            insights.stockout_period && insights.stockout_period <= 6 ? 'text-yellow-400' : 'text-green-400'
          }`}>
            {insights.stockout_date || 'No stockout'}
          </p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
          <p className="text-white/50 text-xs mb-1">Recommended Stock (6mo)</p>
          <p className="text-2xl font-bold text-green-400">{insights.recommendedStock?.toLocaleString() || 'N/A'}</p>
        </div>
      </div>

      {/* Main Chart */}
      <div style={{ height: chartHeight, width: '100%', minHeight: '300px' }} className="mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: xAxisConfig.height }}>
            <defs>
              <linearGradient id="colorHistorical" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="name" 
              stroke="rgba(255,255,255,0.5)" 
              fontSize={xAxisConfig.fontSize}
              tickLine={false}
              angle={xAxisConfig.angle}
              textAnchor={xAxisConfig.textAnchor}
              height={xAxisConfig.height}
              interval={xAxisConfig.interval}
            />
            <YAxis 
              stroke="rgba(255,255,255,0.5)" 
              fontSize={12}
              tickLine={false}
              tickFormatter={(value) => value.toLocaleString()}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="historical" 
              name="Historical Sales" 
              stroke="#3b82f6" 
              fillOpacity={1} 
              fill="url(#colorHistorical)" 
              strokeWidth={2}
              connectNulls
            />
            <Area 
              type="monotone" 
              dataKey="forecast" 
              name={`Forecast (${viewType})`} 
              stroke="#8b5cf6" 
              fillOpacity={1} 
              fill="url(#colorForecast)" 
              strokeWidth={2}
              strokeDasharray="5 5"
              connectNulls
            />
            <Line 
              type="monotone" 
              dataKey="upper" 
              stroke="rgba(139, 92, 246, 0.3)" 
              strokeDasharray="3 3" 
              dot={false}
              name="Upper Bound (95%)"
              connectNulls
            />
            <Line 
              type="monotone" 
              dataKey="lower" 
              stroke="rgba(139, 92, 246, 0.3)" 
              strokeDasharray="3 3" 
              dot={false}
              name="Lower Bound (95%)"
              connectNulls
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Model Info Footer */}
      <div className="flex items-center justify-between text-xs text-white/40 border-t border-white/10 pt-4 flex-wrap gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <span>Model: {data.model?.type || 'unknown'}</span>
          <span>•</span>
          <span>Confidence: {insights.confidence_score}%</span>
          <span>•</span>
          <span>Trend: {insights.trend === 'up' ? '↑' : '↓'} {insights.trendPercent || 0}%</span>
          {data.model?.weights && (
            <>
              <span>•</span>
              <span className="text-blue-400">
                ARIMA: {(data.model.weights.arima * 100).toFixed(0)}% | 
                XGB: {(data.model.weights.xgboost * 100).toFixed(0)}% | 
                Prophet: {(data.model.weights.prophet * 100).toFixed(0)}%
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${
            data.model?.python_running ? 'bg-green-400' : 'bg-yellow-400'
          }`}></span>
          <span>{data.model?.python_running ? 'Python Triple Ensemble Active' : 'Node.js Fallback'}</span>
        </div>
      </div>
    </div>
  )
}

// Main Forecast Component
export const Forecast = () => {
  const [products, setProducts] = useState([])
  const [selectedProducts, setSelectedProducts] = useState([])
  const [overview, setOverview] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  
  // View controls
  const [viewType, setViewType] = useState('monthly')
  const [storeId, setStoreId] = useState('all')
  const [category, setCategory] = useState('all')
  
  const [availableStores] = useState([
    { id: 'all', name: 'All Stores' },
    { id: 'S001', name: 'Main Store' },
    { id: 'S002', name: 'Downtown Branch' },
    { id: 'S003', name: 'Mall Location' }
  ])
  
  const [availableCategories, setAvailableCategories] = useState([
    { id: 'all', name: 'All Categories' }
  ])

  const fetchProducts = useCallback(async () => {
    try {
      const response = await inventoryAPI.getAll()
      setProducts(response.data)
      
      // Extract unique categories
      const categories = [...new Set(response.data.map(p => p.category).filter(Boolean))]
      const categoryOptions = [
        { id: 'all', name: 'All Categories' },
        ...categories.map(cat => ({ id: cat, name: cat }))
      ]
      setAvailableCategories(categoryOptions)
    } catch (error) {
      console.error('Failed to fetch products:', error)
    }
  }, [])

  // FIXED: Fetch ALL products for overview, not just low stock
  const fetchOverview = useCallback(async () => {
    try {
      const response = await forecastAPI.getAllForecasts({
        params: {
          view_type: viewType,
          store_id: storeId,
          category: category
        }
      })
      setOverview(response.data)
      setLastUpdated(new Date())
    } catch (error) {
      console.error('Failed to fetch overview:', error)
      // Fallback to inventory
      try {
        const response = await inventoryAPI.getAll()
        const overviewData = response.data.map(item => ({
          product: {
            id: item.id,
            name: item.name,
            sku: item.sku,
            current_stock: item.quantity,
            min_stock_level: item.min_stock_level,
            category: item.category
          },
          status: item.quantity <= item.min_stock_level ? 'critical' : 
                  item.quantity <= item.min_stock_level * 1.5 ? 'warning' : 'good',
          monthsUntilStockout: item.quantity > 0 ? Math.round(item.quantity / 30) : 0,
          recommendedOrder: item.min_stock_level * 2
        }))
        setOverview(overviewData)
      } catch (e) {
        console.error('Failed to fetch inventory fallback:', e)
      }
    } finally {
      setLoading(false)
    }
  }, [viewType, storeId, category])

  const refreshAll = useCallback(async () => {
    setRefreshing(true)
    await Promise.all([fetchProducts(), fetchOverview()])
    setRefreshing(false)
  }, [fetchProducts, fetchOverview])

  useEffect(() => {
    fetchProducts()
    fetchOverview()
    const interval = setInterval(() => {
      fetchProducts()
      fetchOverview()
    }, 30000)
    return () => clearInterval(interval)
  }, [fetchProducts, fetchOverview])

  const handleViewTypeChange = (newViewType) => {
    setViewType(newViewType)
  }

  const addProduct = (productId) => {
    if (!selectedProducts.find(p => p === productId)) {
      setSelectedProducts([...selectedProducts, productId])
    }
    setShowDropdown(false)
  }

  const removeProduct = (productId) => {
    setSelectedProducts(selectedProducts.filter(id => id !== productId))
  }

  // Filter products based on category
  const filteredProducts = products.filter(p => {
    const categoryMatch = category === 'all' || p.category === category
    return categoryMatch && !selectedProducts.includes(p.id)
  })

  // Prepare summary data for charts - AGGREGATE ALL PRODUCTS
  const statusData = [
    { name: 'Critical', value: overview.filter(o => o.status === 'critical').length, color: '#ef4444' },
    { name: 'Warning', value: overview.filter(o => o.status === 'warning').length, color: '#f59e0b' },
    { name: 'Good', value: overview.filter(o => o.status === 'good').length, color: '#10b981' }
  ].filter(d => d.value > 0)

  // Show top 5 products by stock level
  const stockData = overview
    .sort((a, b) => (b.product?.current_stock || 0) - (a.product?.current_stock || 0))
    .slice(0, 5)
    .map(item => ({
      name: item.product?.name?.split(' ').slice(0, 2).join(' ') || 'Unknown',
      current: item.product?.current_stock || 0,
      recommended: item.recommendedOrder || 0
    }))

  if (loading) return <PageLoader />

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold mb-1">Strategic Demand Forecasting</h2>
          <p className="text-white/50 text-sm">Long-term planning 2025-2028 • Last updated: {lastUpdated.toLocaleTimeString()}</p>
        </div>
        <button 
          onClick={refreshAll}
          disabled={refreshing}
          className="glass-button flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh All'}
        </button>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Products" 
          value={products.length} 
          subtitle="Active in system"
          icon={Package}
          color="blue"
        />
        <MetricCard 
          title="Critical Stock" 
          value={overview.filter(o => o.status === 'critical').length} 
          subtitle="Need immediate attention"
          icon={AlertTriangle}
          color="red"
        />
        <MetricCard 
          title="Active Forecasts" 
          value={selectedProducts.length} 
          subtitle="Products being analyzed"
          icon={TrendingUp}
          color="green"
        />
        <MetricCard 
          title="Forecast Horizon" 
          value={viewType === 'yearly' ? '4 Years' : viewType === 'quarterly' ? '16 Quarters' : '48 Months'} 
          subtitle="2025-2028 strategic view"
          icon={Calendar}
          color="purple"
        />
      </div>

      {/* View Controls Bar - WITH CATEGORY FILTER */}
      <div className="glass-card p-4">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <BarChart3 size={20} className="text-blue-400" />
            <span className="text-white font-medium">View:</span>
            <ViewToggle currentView={viewType} onChange={handleViewTypeChange} />
          </div>
          
          <div className="h-8 w-px bg-white/10"></div>
          
          <div className="flex items-center gap-3">
            <Store size={20} className="text-blue-400" />
            <span className="text-white font-medium">Store:</span>
            <select
              value={storeId}
              onChange={(e) => {
                setStoreId(e.target.value)
                setSelectedProducts([])
              }}
              className="bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50"
            >
              {availableStores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="h-8 w-px bg-white/10"></div>
          
          {/* NEW: Category Filter */}
          <div className="flex items-center gap-3">
            <Tag size={20} className="text-blue-400" />
            <span className="text-white font-medium">Category:</span>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value)
                setSelectedProducts([])
              }}
              className="bg-slate-800/50 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50"
            >
              {availableCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Charts Row - SHOWING ALL PRODUCTS AGGREGATED */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Distribution - ALL PRODUCTS */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-400"></div>
            Stock Status Distribution ({overview.length} Products)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products Bar Chart - SHOWING TOP 5 */}
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-400"></div>
            Top 5 Products: Stock Levels vs Recommended (6-Month)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis 
                  dataKey="name" 
                  stroke="rgba(255,255,255,0.5)" 
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.5)" 
                  fontSize={12}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="current" name="Current Stock" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recommended" name="Recommended (6mo)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Product Selector & Forecasts */}
      <div className="glass-card p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold">Product Forecasts 2025-2028</h3>
            <p className="text-white/60 text-sm">
              {viewType === 'monthly' ? 'Monthly granularity' : 
               viewType === 'quarterly' ? 'Quarterly aggregation' : 'Yearly aggregation'} 
              {' • '}
              {storeId === 'all' ? 'All stores' : `Store: ${storeId}`}
              {' • '}
              {category === 'all' ? 'All categories' : `Category: ${category}`}
            </p>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              disabled={filteredProducts.length === 0}
              className="glass-button flex items-center gap-2 disabled:opacity-50"
            >
              <Plus size={18} />
              Add Product
              <ChevronDown size={16} className={`transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
            </button>
            
            {showDropdown && filteredProducts.length > 0 && (
              <div className="absolute right-0 mt-2 w-72 max-h-64 overflow-y-auto glass-card z-50 py-2">
                {filteredProducts.map(product => (
                  <button
                    key={product.id}
                    onClick={() => addProduct(product.id)}
                    className="w-full text-left px-4 py-2 hover:bg-white/10 transition-colors flex items-center gap-3"
                  >
                    <Package size={16} className="text-blue-400" />
                    <div>
                      <p className="font-medium text-sm">{product.name}</p>
                      <p className="text-xs text-white/50">
                        Stock: {product.quantity} • SKU: {product.sku}
                        {product.category && <span className="text-blue-400 ml-1">• {product.category}</span>}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {showDropdown && filteredProducts.length === 0 && (
              <div className="absolute right-0 mt-2 w-72 glass-card z-50 py-4 px-4 text-center text-white/50 text-sm">
                No products available in this category
              </div>
            )}
          </div>
        </div>

        {selectedProducts.length === 0 ? (
          <div className="text-center py-12 text-white/50">
            <TrendingUp size={48} className="mx-auto mb-4 opacity-50" />
            <p>No products selected for forecasting</p>
            <p className="text-sm mt-2">Click "Add Product" to start analyzing 2025-2028 demand</p>
          </div>
        ) : (
          <div className="space-y-6">
            {selectedProducts.map(productId => (
              <ProductForecastCard 
                key={`${productId}-${viewType}-${storeId}-${category}`}
                productId={productId} 
                onRemove={removeProduct}
                viewType={viewType}
                storeId={storeId}
              />
            ))}
          </div>
        )}
      </div>

      {/* Overview Table - SHOWING ALL PRODUCTS */}
      <div className="glass-card p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">All Products Overview ({overview.length} products)</h3>
          <button
            onClick={fetchOverview}
            className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-4 text-white/60 font-medium">Product</th>
                <th className="text-left py-3 px-4 text-white/60 font-medium">Category</th>
                <th className="text-left py-3 px-4 text-white/60 font-medium">Current Stock</th>
                <th className="text-left py-3 px-4 text-white/60 font-medium">Status</th>
                <th className="text-left py-3 px-4 text-white/60 font-medium">Months Left</th>
                <th className="text-left py-3 px-4 text-white/60 font-medium">6-Mo Order</th>
              </tr>
            </thead>
            <tbody>
              {overview.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-white/50">
                    No products available. Add inventory items to see forecasts.
                  </td>
                </tr>
              ) : (
                overview.map((item, index) => (
                  <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 font-medium">{item.product?.name || 'Unknown'}</td>
                    <td className="py-3 px-4 text-white/60">{item.product?.category || 'N/A'}</td>
                    <td className="py-3 px-4">{item.product?.current_stock || 0}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        item.status === 'critical' ? 'bg-red-500/20 text-red-400' :
                        item.status === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        {(item.status || 'UNKNOWN').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4">{item.monthsUntilStockout || 'N/A'}</td>
                    <td className="py-3 px-4 font-bold text-blue-400">{item.recommendedOrder || 0}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}