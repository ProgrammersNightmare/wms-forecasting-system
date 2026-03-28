import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, UserPlus, Eye, EyeOff } from 'lucide-react'
import { userAPI } from '../../api/axios'

export const CreateUser = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'Staff',
    department: '',
    phone: ''
  })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const newErrors = {}
    if (!formData.username.trim()) newErrors.username = 'Username is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Valid email required'
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      await userAPI.create(formData)
      // FIXED: Changed from /users to /dashboard/users
      navigate('/dashboard/users')
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || 'Failed to create user' })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  return (
    <div className="page-container max-w-2xl mx-auto">
      {/* FIXED: Changed from /users to /dashboard/users */}
      <button
        onClick={() => navigate('/dashboard/users')}
        className="glass-button-secondary flex items-center gap-2 mb-6"
      >
        <ArrowLeft size={18} />
        Back to Users
      </button>

      <div className="glass-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
            <UserPlus size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Create User</h2>
            <p className="text-white/60">Add a new system user</p>
          </div>
        </div>

        {errors.submit && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500/30 text-red-200">
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-white/80">Username *</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className={`w-full glass-input ${errors.username ? 'border-red-500' : ''}`}
                placeholder="Enter username"
              />
              {errors.username && <p className="mt-1 text-sm text-red-400">{errors.username}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white/80">Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full glass-input ${errors.email ? 'border-red-500' : ''}`}
                placeholder="user@example.com"
              />
              {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white/80">Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full glass-input"
                placeholder="e.g., Operations, HR, Warehouse"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white/80">Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full glass-input"
                placeholder="+1234567890"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-white/80">Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full glass-input pr-10 ${errors.password ? 'border-red-500' : ''}`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-white/80">Role *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full glass-input"
              >
                <option value="Staff" className="bg-slate-800">Staff</option>
                <option value="Manager" className="bg-slate-800">Manager</option>
                <option value="Admin" className="bg-slate-800">Admin</option>
                <option value="ContentCreator" className="bg-slate-800">Content Creator</option>
                <option value="HR" className="bg-slate-800">HR</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-white/10">
            {/* FIXED: Changed from /users to /dashboard/users */}
            <button
              type="button"
              onClick={() => navigate('/dashboard/users')}
              className="glass-button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="glass-button flex items-center gap-2"
            >
              {loading ? (
                <span className="animate-spin">⌛</span>
              ) : (
                <>
                  <UserPlus size={18} />
                  Create User
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}