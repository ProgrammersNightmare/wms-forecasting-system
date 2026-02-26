import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Package, 
  ArrowLeftRight, 
  TrendingUp, 
  FileText, 
  Users, 
  ClipboardList, 
  Settings, 
  Menu, 
  X,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const { user, logout, hasRole } = useAuth()
  const location = useLocation()

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', permission: 'view_inventory' },
    { path: '/inventory', icon: Package, label: 'Inventory', permission: 'view_inventory' },
    { path: '/transactions', icon: ArrowLeftRight, label: 'Transactions', permission: 'view_transaction' },
    { path: '/forecast', icon: TrendingUp, label: 'Forecasting', permission: 'view_forecast' },
    { path: '/reports', icon: FileText, label: 'Reports', permission: 'view_reports' },
    ...(hasRole('Admin') ? [{ path: '/users', icon: Users, label: 'Users', permission: 'manage_users' }] : []),
    ...(hasRole('Admin') ? [{ path: '/audit', icon: ClipboardList, label: 'Audit Logs', permission: 'view_audit_logs' }] : []),
    { path: '/settings', icon: Settings, label: 'Settings', permission: null },
  ]

  const toggleSidebar = () => setIsCollapsed(!isCollapsed)
  const toggleMobile = () => setIsMobileOpen(!isMobileOpen)

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center w-full' : ''}`}>
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg">
            <Package className="text-white" size={20} />
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="font-bold text-lg leading-tight">WMS</h1>
              <p className="text-xs text-white/60">Warehouse System</p>
            </div>
          )}
        </div>
        <button 
          onClick={toggleSidebar}
          className="hidden lg:block p-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setIsMobileOpen(false)}
            className={({ isActive }) => `
              sidebar-item ${isActive ? 'active' : ''} 
              ${isCollapsed ? 'justify-center px-2' : ''}
            `}
          >
            <item.icon size={20} />
            {!isCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className={`glass-card p-3 mb-3 ${isCollapsed ? 'hidden' : ''}`}>
          <p className="text-sm font-medium">{user?.username}</p>
          <p className="text-xs text-white/60">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className={`sidebar-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/20 ${isCollapsed ? 'justify-center px-2' : ''}`}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={toggleMobile}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass-dark"
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          glass-dark flex flex-col
          transition-all duration-300 ease-in-out
          ${isCollapsed ? 'lg:w-20' : 'w-64'}
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <SidebarContent />
      </aside>
    </>
  )
}