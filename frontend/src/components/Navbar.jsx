import { useState, useEffect, useRef } from 'react'
import { Bell, Search, User, X, Package, ArrowUp, ArrowDown, AlertTriangle, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { dashboardAPI } from '../api/axios'
import { useNavigate } from 'react-router-dom'

export const Navbar = ({ title }) => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const notificationRef = useRef(null)

  // Fetch notifications (low stock + recent transactions)
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await dashboardAPI.getStats()
        const data = response.data
        
        const newNotifications = []
        
        // Add low stock alerts
        if (data.lowStockItems && data.lowStockItems.length > 0) {
          data.lowStockItems.forEach((item, index) => {
            newNotifications.push({
              id: `low-stock-${item.id}`,
              type: 'warning',
              title: 'Low Stock Alert',
              message: `${item.name} has only ${item.quantity} units left`,
              time: new Date().toISOString(),
              read: false,
              link: '/inventory',
              icon: AlertTriangle,
              color: 'text-orange-400'
            })
          })
        }
        
        // Add recent transactions as notifications
        if (data.recentActivity && data.recentActivity.length > 0) {
          data.recentActivity.slice(0, 3).forEach((activity) => {
            const isStockIn = activity.type === 'IN'
            newNotifications.push({
              id: `transaction-${activity.id}`,
              type: 'transaction',
              title: isStockIn ? 'Stock In' : 'Stock Out',
              message: `${activity.item_name} - ${activity.quantity} units`,
              time: activity.created_at,
              read: false,
              link: '/transactions',
              icon: isStockIn ? ArrowUp : ArrowDown,
              color: isStockIn ? 'text-green-400' : 'text-red-400'
            })
          })
        }
        
        setNotifications(newNotifications)
        setUnreadCount(newNotifications.filter(n => !n.read).length)
      } catch (error) {
        console.error('Failed to fetch notifications:', error)
      }
    }

    fetchNotifications()
    
    // Refresh every 30 seconds
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const markAsRead = (id) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id)
    setShowNotifications(false)
    navigate(notification.link)
  }

  const formatTime = (timeString) => {
    const date = new Date(timeString)
    const now = new Date()
    const diff = (now - date) / 1000 // seconds
    
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return date.toLocaleDateString()
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/inventory?search=${encodeURIComponent(searchQuery)}`)
      setSearchQuery('')
    }
  }

  return (
    <header className="glass-dark border-b border-white/10 px-6 py-4 sticky top-0 z-30">
      <div className="flex items-center justify-between">
        <div className="lg:hidden w-10" /> {/* Spacer for mobile menu button */}
        
        <h2 className="text-xl font-semibold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
          {title}
        </h2>

        <div className="flex items-center gap-4">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 glass-input py-1.5 px-3">
            <Search size={16} className="text-white/50" />
            <input 
              type="text" 
              placeholder="Search inventory..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-48 placeholder-white/40"
            />
          </form>

          {/* Notification Bell */}
          <div className="relative" ref={notificationRef}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 glass-dark rounded-xl shadow-2xl border border-white/10 overflow-hidden z-50">
                <div className="flex items-center justify-between p-4 border-b border-white/10">
                  <h3 className="font-semibold">Notifications</h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllAsRead}
                      className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                      <Check size={12} />
                      Mark all read
                    </button>
                  )}
                </div>
                
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-white/50">
                      <Bell size={32} className="mx-auto mb-3 opacity-30" />
                      <p>No notifications yet</p>
                      <p className="text-xs mt-1">We'll notify you of important updates</p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                        className={`
                          p-4 border-b border-white/5 cursor-pointer hover:bg-white/5 transition-colors
                          ${!notification.read ? 'bg-blue-500/10' : ''}
                        `}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`mt-0.5 ${notification.color}`}>
                            <notification.icon size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium text-sm truncate">{notification.title}</p>
                              <span className="text-xs text-white/40 whitespace-nowrap">
                                {formatTime(notification.time)}
                              </span>
                            </div>
                            <p className="text-sm text-white/70 mt-0.5 line-clamp-2">
                              {notification.message}
                            </p>
                          </div>
                          {!notification.read && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                markAsRead(notification.id)
                              }}
                              className="text-blue-400 hover:text-blue-300"
                              title="Mark as read"
                            >
                              <div className="w-2 h-2 bg-blue-400 rounded-full" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                
                {notifications.length > 0 && (
                  <div className="p-3 border-t border-white/10 text-center">
                    <button 
                      onClick={() => {
                        setShowNotifications(false)
                        navigate('/audit')
                      }}
                      className="text-sm text-blue-400 hover:text-blue-300"
                    >
                      View all activity
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-3 pl-4 border-l border-white/10">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <User size={18} />
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium">{user?.username}</p>
              <p className="text-xs text-white/60">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}