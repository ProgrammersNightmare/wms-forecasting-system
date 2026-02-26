import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../api/axios'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext(null)

const ROLE_PERMISSIONS = {
  Admin: [
    'add_inventory',
    'update_inventory',
    'delete_inventory',
    'view_inventory',
    'create_transaction',
    'view_transaction',
    'manage_users',
    'view_audit_logs',
    'view_forecast',
    'view_reports',
  ],
  Manager: [
    'add_inventory',
    'update_inventory',
    'view_inventory',
    'create_transaction',
    'view_transaction',
    'view_forecast',
    'view_reports',
  ],
  Staff: [
    'view_inventory',
    'create_transaction',
    'view_transaction',
  ],
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const initAuth = () => {
      const token = localStorage.getItem('token')
      const savedUser = localStorage.getItem('user')
      
      if (token && savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser)
          setUser(parsedUser)
        } catch (error) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials)
      const { token, user } = response.data
      
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      setUser(user)
      navigate('/')
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed',
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/login')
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
    login,
    logout,
    hasRole,
    hasPermission,
    isAuthenticated: !!user,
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