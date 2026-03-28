import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { authAPI } from '../api/axios'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext(null)

// 5 minutes in milliseconds
const INACTIVITY_TIMEOUT = 5 * 60 * 1000

const ROLE_PERMISSIONS = {
  Admin: [
    'view_inventory', 'add_inventory', 'update_inventory', 'delete_inventory',
    'view_transaction', 'create_transaction',
    'view_users', 'create_users', 'update_users', 'delete_users',
    'view_audit_logs',
    'view_forecast', 'view_reports',
    'manage_blog', 'manage_jobs', 'manage_company',
    'view_contact_messages', 'reply_contact_messages',
    'send_messages', 'view_messages'
  ],
  Manager: [
    'view_inventory', 'add_inventory', 'update_inventory',
    'view_transaction', 'create_transaction',
    'view_forecast', 'view_reports',
    'manage_blog', 'manage_jobs', 'manage_company',
    'send_messages', 'view_messages'
  ],
  Staff: [
    'view_inventory',
    'view_transaction', 'create_transaction',
    'send_messages', 'view_messages'
  ],
  ContentCreator: [
    'view_inventory',
    'manage_blog',
    'send_messages', 'view_messages'
  ],
  HR: [
    'view_inventory',
    'manage_jobs',
    'send_messages', 'view_messages'
  ]
}

// Helper: Extract subdomain from current URL
const getSubdomain = () => {
  const hostname = window.location.hostname
  
  // Localhost development: tenant1.localhost → tenant1
  if (hostname.includes('localhost') && hostname !== 'localhost') {
    return hostname.split('.')[0]
  }
  
  // Production: tenant.yourplatform.com → tenant
  const parts = hostname.split('.')
  if (parts.length >= 3) {
    return parts[0]
  }
  
  return null // Plain localhost or platform domain
}

// Helper: Check if we're on platform domain (not tenant subdomain)
const isPlatformDomain = () => {
  const hostname = window.location.hostname
  const platformDomain = import.meta.env.VITE_PLATFORM_DOMAIN || 'localhost'
  
  if (hostname === platformDomain || hostname === `www.${platformDomain}`) {
    return true
  }
  
  return !getSubdomain()
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentTenant, setCurrentTenant] = useState(null)
  const navigate = useNavigate()
  
  // Use ref to store timer so it persists across renders
  const inactivityTimerRef = useRef(null)
  const lastActivityRef = useRef(Date.now())

  // Logout function
  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('tenant')
    setUser(null)
    setCurrentTenant(null)
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current)
    }
    navigate('/login', { replace: true })
  }, [navigate])

  // Reset inactivity timer
  const resetInactivityTimer = useCallback(() => {
    lastActivityRef.current = Date.now()
    
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current)
    }

    // Only set timer if user is logged in
    if (localStorage.getItem('token')) {
      inactivityTimerRef.current = setTimeout(() => {
        console.log('5 minutes of inactivity - logging out')
        logout()
      }, INACTIVITY_TIMEOUT)
    }
  }, [logout])

  // Activity event handlers
  const handleActivity = useCallback(() => {
    resetInactivityTimer()
  }, [resetInactivityTimer])

  useEffect(() => {
    const initAuth = () => {
      const token = localStorage.getItem('token')
      const savedUser = localStorage.getItem('user')
      const savedTenant = localStorage.getItem('tenant')
      
      if (token && savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser)
          setUser(parsedUser)
          if (savedTenant) {
            setCurrentTenant(JSON.parse(savedTenant))
          }
          resetInactivityTimer()
        } catch (error) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          localStorage.removeItem('tenant')
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [resetInactivityTimer])

  // Add activity listeners when user is logged in
  useEffect(() => {
    if (!user) return

    const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click']
    
    const addListeners = () => {
      activityEvents.forEach(event => {
        document.addEventListener(event, handleActivity, true)
      })
    }
    
    const removeListeners = () => {
      activityEvents.forEach(event => {
        document.removeEventListener(event, handleActivity, true)
      })
    }

    addListeners()
    
    return () => {
      removeListeners()
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current)
      }
    }
  }, [user, handleActivity])

  // Login with subdomain support
  const login = async (credentials) => {
    try {
      const subdomain = getSubdomain()
      
      const loginData = {
        ...credentials,
        subdomain
      }
      
      console.log('🔐 Login attempt:', { 
        email: credentials.email, 
        subdomain: subdomain || 'dev (fallback)',
        hostname: window.location.hostname 
      })
      
      const response = await authAPI.login(loginData)
      const { token, user, tenant } = response.data
      
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      if (tenant) {
        localStorage.setItem('tenant', JSON.stringify(tenant))
        setCurrentTenant(tenant)
      }
      
      setUser(user)
      resetInactivityTimer()
      navigate('/dashboard', { replace: true })
      
      return { success: true, tenant }
    } catch (error) {
      console.error('❌ Login error:', error.response?.data || error.message)
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed',
      }
    }
  }

  // Switch tenant (for platform admins managing multiple tenants)
  const switchTenant = async (subdomain) => {
    try {
      const response = await authAPI.switchTenant(subdomain)
      const { token, user, tenant } = response.data
      
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      localStorage.setItem('tenant', JSON.stringify(tenant))
      
      setUser(user)
      setCurrentTenant(tenant)
      
      return { success: true, tenant }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to switch tenant',
      }
    }
  }

  const hasRole = (role) => {
    return user?.role === role
  }

  const hasPermission = (permission) => {
    if (!user) return false
    const permissions = ROLE_PERMISSIONS[user.role] || []
    return permissions.includes(permission)
  }

  const value = {
    user,
    loading,
    currentTenant,
    login,
    logout,
    switchTenant,
    hasRole,
    hasPermission,
    isAuthenticated: !!user,
    isPlatformDomain: isPlatformDomain(),
    subdomain: getSubdomain(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}