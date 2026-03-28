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
  ChevronRight,
  Info,
  BookOpen,
  Phone,
  Briefcase,
  Building2,
  Mail,
  MessageCircle,
  MapPin,
  Star,
  Layers
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const { user, logout, hasRole } = useAuth()
  const location = useLocation()

  // Menu items based on roles
  const warehouseMenuItems = []
  if (hasRole('Admin') || hasRole('Manager') || hasRole('Staff')) {
    warehouseMenuItems.push(
      { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/dashboard/inventory', icon: Package, label: 'Inventory' },
      { path: '/dashboard/transactions', icon: ArrowLeftRight, label: 'Transactions' }
    )
  }

  const managementMenuItems = []
  if (hasRole('Admin') || hasRole('Manager')) {
    managementMenuItems.push(
      { path: '/dashboard/forecast', icon: TrendingUp, label: 'Forecasting' },
      { path: '/dashboard/reports', icon: FileText, label: 'Reports' }
    )
  }

  const adminMenuItems = []
  if (hasRole('Admin')) {
    adminMenuItems.push(
      { path: '/dashboard/users', icon: Users, label: 'Users' },
      { path: '/dashboard/audit', icon: ClipboardList, label: 'Audit Logs' },
      { path: '/dashboard/contact-messages', icon: Mail, label: 'Messages' }
    )
  }

  const contentMenuItems = []
  if (hasRole('Admin') || hasRole('Manager') || hasRole('ContentCreator')) {
    contentMenuItems.push(
      { path: '/dashboard/blog', icon: BookOpen, label: 'Blog' }
    )
  }

  const jobsMenuItems = []
  if (hasRole('Admin') || hasRole('Manager') || hasRole('HR')) {
    jobsMenuItems.push(
      { path: '/dashboard/jobs', icon: Briefcase, label: 'Jobs' }
    )
  }

  const companyMenuItems = []
  if (hasRole('Admin') || hasRole('Manager')) {
    companyMenuItems.push(
      { path: '/dashboard/company', icon: Building2, label: 'Company' }
    )
  }

  // NEW: Locations menu
  const locationsMenuItems = []
  if (hasRole('Admin') || hasRole('Manager')) {
    locationsMenuItems.push(
      { path: '/dashboard/locations', icon: MapPin, label: 'Locations' }
    )
  }

  // NEW: Services menu
  const servicesMenuItems = []
  if (hasRole('Admin') || hasRole('Manager') || hasRole('ContentCreator')) {
    servicesMenuItems.push(
      { path: '/dashboard/services', icon: Layers, label: 'Services' }
    )
  }

  // NEW: Testimonials menu
  const testimonialsMenuItems = []
  if (hasRole('Admin') || hasRole('Manager') || hasRole('ContentCreator')) {
    testimonialsMenuItems.push(
      { path: '/dashboard/testimonials', icon: Star, label: 'Testimonials' }
    )
  }

  const communicationMenuItems = [
    { path: '/dashboard/conversations', icon: MessageCircle, label: 'Chat' }
  ]

  const publicMenuItems = [
    { path: '/about', icon: Info, label: 'About Us', external: true },
    { path: '/blog', icon: BookOpen, label: 'Blog', external: true },
    { path: '/jobs', icon: Briefcase, label: 'Careers', external: true },
    { path: '/contact', icon: Phone, label: 'Contact', external: true },
  ]

  const toggleSidebar = () => setIsCollapsed(!isCollapsed)
  const toggleMobile = () => setIsMobileOpen(!isMobileOpen)

  const isActiveRoute = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard'
    }
    return location.pathname.startsWith(path)
  }

  const renderMenuSection = (items, title, colorClass = 'blue') => {
    if (items.length === 0) return null
    
    const colorStyles = {
      blue: { active: 'bg-blue-600/20 text-blue-300 border-blue-500', icon: 'text-blue-400' },
      purple: { active: 'bg-purple-600/20 text-purple-300 border-purple-500', icon: 'text-purple-400' },
      green: { active: 'bg-green-600/20 text-green-300 border-green-500', icon: 'text-green-400' },
      orange: { active: 'bg-orange-600/20 text-orange-300 border-orange-500', icon: 'text-orange-400' },
      red: { active: 'bg-red-600/20 text-red-300 border-red-500', icon: 'text-red-400' },
      teal: { active: 'bg-teal-600/20 text-teal-300 border-teal-500', icon: 'text-teal-400' },
      pink: { active: 'bg-pink-600/20 text-pink-300 border-pink-500', icon: 'text-pink-400' },
    }

    const style = colorStyles[colorClass]

    return (
      <>
        {!isCollapsed && title && (
          <p className="px-3 text-xs text-white/40 uppercase tracking-wider mb-2 mt-4">{title}</p>
        )}
        {isCollapsed && title && <div className="h-4" />}
        
        {items.map((item) => {
          const isActive = isActiveRoute(item.path)
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileOpen(false)}
              title={isCollapsed ? item.label : ''}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative
                ${isCollapsed ? 'justify-center' : ''}
                ${isActive 
                  ? `${style.active} border-l-4 font-medium` 
                  : 'text-white/70 hover:bg-white/10 hover:text-white border-l-4 border-transparent'
                }
              `}
            >
              <item.icon size={20} className={isActive ? style.icon : 'group-hover:text-white'} />
              {!isCollapsed && <span>{item.label}</span>}
              
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </NavLink>
          )
        })}
      </>
    )
  }

  const SidebarContent = () => (
    <>
      {/* Header - Fixed at top */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 flex-shrink-0">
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

      {/* Navigation - Scrollable area */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1 min-h-0">
        {renderMenuSection(warehouseMenuItems, 'Warehouse', 'blue')}
        {renderMenuSection(managementMenuItems, 'Management', 'purple')}
        {renderMenuSection(adminMenuItems, 'Admin', 'red')}
        {renderMenuSection(contentMenuItems, 'Content', 'green')}
        {renderMenuSection(jobsMenuItems, 'Jobs', 'orange')}
        {renderMenuSection(companyMenuItems, 'Company', 'blue')}
        {renderMenuSection(locationsMenuItems, 'Locations', 'teal')}
        {renderMenuSection(servicesMenuItems, 'Services', 'pink')}
        {renderMenuSection(testimonialsMenuItems, 'Testimonials', 'orange')}
        {renderMenuSection(communicationMenuItems, 'Communication', 'green')}

        <div className="my-4 border-t border-white/10" />
        {!isCollapsed && <p className="px-3 text-xs text-white/40 uppercase tracking-wider mb-2">Public Website</p>}
        {isCollapsed && <div className="h-4" />}
        
        {publicMenuItems.map((item) => {
          const isActive = location.pathname === item.path
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileOpen(false)}
              title={isCollapsed ? item.label : ''}
              target="_blank"
              rel="noopener noreferrer"
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative
                ${isCollapsed ? 'justify-center' : ''}
                ${isActive 
                  ? 'bg-orange-600/20 text-orange-300 border-l-4 border-orange-500 font-medium' 
                  : 'text-white/70 hover:bg-white/10 hover:text-white border-l-4 border-transparent'
                }
              `}
            >
              <item.icon size={20} className={isActive ? 'text-orange-400' : 'group-hover:text-white'} />
              {!isCollapsed && (
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm">{item.label}</span>
                  <span className="text-[10px] text-white/40">↗</span>
                </div>
              )}
              
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </NavLink>
          )
        })}

        <div className="my-4 border-t border-white/10" />
        <NavLink
          to="/dashboard/settings"
          onClick={() => setIsMobileOpen(false)}
          title={isCollapsed ? 'Settings' : ''}
          className={`
            flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative
            ${isCollapsed ? 'justify-center' : ''}
            ${isActiveRoute('/dashboard/settings')
              ? 'bg-blue-600/20 text-blue-300 border-l-4 border-blue-500 font-medium' 
              : 'text-white/70 hover:bg-white/10 hover:text-white border-l-4 border-transparent'
            }
          `}
        >
          <Settings size={20} className={isActiveRoute('/dashboard/settings') ? 'text-blue-400' : 'group-hover:text-white'} />
          {!isCollapsed && <span>Settings</span>}
          
          {isCollapsed && (
            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
              Settings
            </div>
          )}
        </NavLink>
      </nav>

      {/* User Info & Logout - Fixed at bottom */}
      <div className="p-4 border-t border-white/10 flex-shrink-0">
        <div className={`glass-card p-3 mb-3 ${isCollapsed ? 'hidden' : ''}`}>
          <p className="text-sm font-medium">{user?.username}</p>
          <p className="text-xs text-white/60 capitalize">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className={`
            flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 w-full
            ${isCollapsed ? 'justify-center' : ''}
            text-red-400 hover:text-red-300 hover:bg-red-500/20
          `}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </>
  )

  return (
    <>
      <button
        onClick={toggleMobile}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass-dark"
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          glass-dark flex flex-col
          transition-all duration-300 ease-in-out
          ${isCollapsed ? 'lg:w-20' : 'w-64'}
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          h-screen overflow-hidden
        `}
      >
        <SidebarContent />
      </aside>
    </>
  )
}