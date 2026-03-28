import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { 
  Package, 
  Eye, 
  EyeOff, 
  Loader2, 
  Warehouse, 
  Boxes, 
  Truck, 
  Shield,
  Zap,
  Globe,
  Building2,
  ArrowRight
} from 'lucide-react'
import warehouseBg from '../assets/m45p06-wifi-industrial-punto-acceso.png'

export const Login = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '',
    subdomain: '' // 🆕 Added subdomain field
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  const [tenantInfo, setTenantInfo] = useState(null)
  const { login } = useAuth()

  // Get tenant info from URL params or localStorage
  useEffect(() => {
    const urlTenant = searchParams.get('tenant')
    const signupData = localStorage.getItem('signupSuccess')
    
    if (urlTenant) {
      setTenantInfo({ subdomain: urlTenant })
      setFormData(prev => ({ ...prev, subdomain: urlTenant }))
      localStorage.setItem('tenantSubdomain', urlTenant)
    } else if (signupData) {
      try {
        const data = JSON.parse(signupData)
        if (data.subdomain) {
          setTenantInfo({ subdomain: data.subdomain, companyName: data.companyName })
          setFormData(prev => ({ ...prev, subdomain: data.subdomain }))
          localStorage.setItem('tenantSubdomain', data.subdomain)
        }
      } catch (e) {
        console.error('Error parsing signup data:', e)
      }
    } else {
      // Check if there's a stored tenant
      const storedTenant = localStorage.getItem('tenantSubdomain')
      if (storedTenant) {
        setTenantInfo({ subdomain: storedTenant })
        setFormData(prev => ({ ...prev, subdomain: storedTenant }))
      }
    }
  }, [searchParams])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // 🆕 Validate subdomain is provided
    if (!formData.subdomain.trim()) {
      setError('Please enter your company URL or subdomain')
      setLoading(false)
      return
    }

    // Include tenant subdomain in login
    const loginData = {
      email: formData.email,
      password: formData.password,
      subdomain: formData.subdomain.trim().toLowerCase()
    }

    const result = await login(loginData)
    
    if (!result.success) {
      setError(result.error)
    } else {
      // Store tenant info for future requests
      if (result.tenant) {
        localStorage.setItem('tenantSubdomain', result.tenant.subdomain)
      }
    }
    
    setLoading(false)
  }

  const features = [
    { icon: Boxes, label: 'Inventory Tracking', color: 'blue' },
    { icon: Truck, label: 'Logistics', color: 'green' },
    { icon: Zap, label: 'AI Forecasting', color: 'purple' },
  ]

  const stats = [
    { value: '99.9%', label: 'Uptime', color: 'cyan' },
    { value: '500+', label: 'Warehouses', color: 'green' },
    { value: '24/7', label: 'Support', color: 'purple' },
  ]

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-slate-950">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Left Side - Image & Content */}
      <div className="hidden lg:flex lg:w-[55%] xl:w-[60%] relative">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${warehouseBg})` }}
        />
        
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/98 to-slate-950/85" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/40" />
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20 w-full">
          {/* Logo Badge */}
          <div className="mb-8 inline-flex">
            <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 backdrop-blur-md border border-white/10">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <Warehouse size={18} className="text-white" />
              </div>
              <span className="text-sm font-medium text-white/80">WMS Enterprise</span>
            </div>
          </div>

          {/* Main Headline */}
          <div className="mb-6">
            <h1 className="text-5xl xl:text-6xl font-bold mb-4 leading-[1.1] tracking-tight">
              Smart Warehouse<br />
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Management
              </span>
            </h1>
            <p className="text-lg text-white/60 max-w-lg leading-relaxed">
              Next-generation inventory intelligence. Streamline operations with AI-powered forecasting and real-time analytics.
            </p>
          </div>

          {/* Feature Pills */}
          <div className="flex flex-wrap gap-3 mb-10">
            {features.map((feature, idx) => (
              <div 
                key={idx}
                className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 cursor-default"
              >
                <div className={`p-1.5 rounded-lg bg-${feature.color}-500/20`}>
                  <feature.icon size={14} className={`text-${feature.color}-400`} />
                </div>
                <span className="text-sm font-medium text-white/80">{feature.label}</span>
              </div>
            ))}
          </div>

          {/* Stats Row */}
          <div className="flex items-center gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <div>
                  <p className={`text-3xl font-bold text-${stat.color}-400`}>{stat.value}</p>
                  <p className="text-sm text-white/50">{stat.label}</p>
                </div>
                {idx < stats.length - 1 && (
                  <div className="h-10 w-px bg-white/10" />
                )}
              </div>
            ))}
          </div>

          {/* Trust Badge */}
          <div className="mt-12 flex items-center gap-4 text-white/40 text-sm">
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-green-400" />
              <span>SOC 2 Certified</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-white/20" />
            <div className="flex items-center gap-2">
              <Globe size={14} className="text-blue-400" />
              <span>Global CDN</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-[45%] xl:w-[40%] flex items-center justify-center p-6 relative">
        <div className="w-full max-w-md">
          {/* Mobile Header */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-xl shadow-blue-500/25 mb-4">
              <Package size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold">WMS Enterprise</h1>
          </div>

          {/* Tenant Info Banner */}
          {tenantInfo && (
            <div className="mb-6 p-4 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center gap-3">
              <Building2 size={20} className="text-teal-400" />
              <div>
                <p className="text-sm text-teal-300 font-medium">
                  {tenantInfo.companyName || 'Your Workspace'}
                </p>
                <p className="text-xs text-teal-400/70">
                  {tenantInfo.subdomain}.localhost
                </p>
              </div>
            </div>
          )}

          {/* Login Card */}
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl opacity-50" />
            
            <div className="relative bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
              {/* Header */}
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">Welcome Back</h2>
                <p className="text-white/50 text-sm">
                  {tenantInfo ? 'Sign in to your workspace' : 'Enter your workspace URL to sign in'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-sm flex items-center gap-2 animate-shake">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    {error}
                  </div>
                )}

                {/* 🆕 SUBDOMAIN FIELD - Always visible for manual entry */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-white/70">Workspace URL</label>
                  <div className={`relative transition-all duration-200 ${focusedField === 'subdomain' ? 'transform scale-[1.02]' : ''}`}>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Globe size={16} className="text-white/30" />
                    </div>
                    <input
                      type="text"
                      value={formData.subdomain}
                      onChange={(e) => setFormData({ ...formData, subdomain: e.target.value })}
                      onFocus={() => setFocusedField('subdomain')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-xl pl-10 pr-24 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                      placeholder="your-company"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-white/30 text-sm">.localhost</span>
                    </div>
                  </div>
                  <p className="text-xs text-white/30">
                    Enter your company subdomain (e.g., "acme" for acme.localhost)
                  </p>
                </div>

                {/* Email Field */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-white/70">Email Address</label>
                  <div className={`relative transition-all duration-200 ${focusedField === 'email' ? 'transform scale-[1.02]' : ''}`}>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                      placeholder="name@company.com"
                      required
                    />
                    <Package size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20" />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-white/70">Password</label>
                  <div className={`relative transition-all duration-200 ${focusedField === 'password' ? 'transform scale-[1.02]' : ''}`}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all pr-10"
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Options */}
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <div className="relative">
                      <input type="checkbox" className="peer sr-only" />
                      <div className="w-4 h-4 rounded border border-white/20 bg-slate-800/50 peer-checked:bg-blue-500 peer-checked:border-blue-500 transition-all" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 peer-checked:opacity-100 text-white text-xs">✓</div>
                    </div>
                    <span className="text-white/50 group-hover:text-white/70 transition-colors">Remember me</span>
                  </label>
                  <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors font-medium">
                    Forgot password?
                  </a>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>Sign In</span>
                  )}
                </button>
              </form>

              {/* Don't have account */}
              <div className="mt-6 text-center">
                <p className="text-sm text-white/50">
                  Don't have an account?{' '}
                  <a href="/platform/signup" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                    Create a workspace
                  </a>
                </p>
              </div>

              {/* Divider */}
              {!tenantInfo && (
                <>
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/10" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-2 bg-slate-900/80 text-white/40">Quick Access</span>
                    </div>
                  </div>

                  {/* Demo Credentials */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, email: 'admin@example.com', password: 'password' }))}
                      className="p-3 rounded-xl bg-slate-800/50 border border-white/5 hover:border-blue-500/30 hover:bg-slate-800 transition-all text-left group"
                    >
                      <p className="text-xs text-white/40 mb-1">Admin</p>
                      <p className="text-xs text-white font-medium group-hover:text-blue-400 transition-colors">admin@example.com</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, email: 'manager@example.com', password: 'password' }))}
                      className="p-3 rounded-xl bg-slate-800/50 border border-white/5 hover:border-blue-500/30 hover:bg-slate-800 transition-all text-left group"
                    >
                      <p className="text-xs text-white/40 mb-1">Manager</p>
                      <p className="text-xs text-white font-medium group-hover:text-blue-400 transition-colors">manager@example.com</p>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-white/30 mt-6">
            © 2026 WMS Enterprise. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}