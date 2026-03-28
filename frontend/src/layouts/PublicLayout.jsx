import { useState, useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Menu, X, Phone, Mail, MapPin, Package, Search, ArrowUpRight, User } from 'lucide-react'
import { publicAPI } from '../api/axios'

export const PublicLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [companyInfo, setCompanyInfo] = useState(null)
  const location = useLocation()

  useEffect(() => {
    fetchCompanyInfo()
    
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const fetchCompanyInfo = async () => {
    try {
      const response = await publicAPI.getCompanyInfo()
      setCompanyInfo(response.data)
    } catch (error) {
      console.error('Failed to fetch company info:', error)
    }
  }

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/services', label: 'Services' },
    { path: '/tracking', label: 'Track' },
    { path: '/locations', label: 'Locations' },
    { path: '/blog', label: 'News' },
    { path: '/careers', label: 'Careers' },
    { path: '/contact', label: 'Contact' },
  ]

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled ? 'bg-slate-950/95 backdrop-blur-xl border-b border-white/10' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo - Tenant Specific */}
            <Link to="/" className="flex items-center gap-3 group">
              {companyInfo?.logo ? (
                <img src={companyInfo.logo} alt={companyInfo.company_name} className="h-10 w-auto" />
              ) : (
                <div className="relative w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Package className="text-white" size={20} />
                </div>
              )}
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white">
                  {companyInfo?.company_name || 'Warehouse Co.'}
                </h1>
                <p className="text-xs text-slate-400 -mt-1">
                  {companyInfo?.tagline || 'Logistics & Distribution'}
                </p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-3 py-2 text-sm font-medium transition-colors rounded-full ${
                    isActive(link.path) ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isActive(link.path) && (
                    <span className="absolute inset-0 bg-white/10 rounded-full" />
                  )}
                  <span className="relative">{link.label}</span>
                </Link>
              ))}
            </div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/tracking"
                className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-full hover:bg-cyan-500/20 transition-all"
              >
                <Search size={16} />
                <span className="text-sm font-medium">Track</span>
              </Link>
              
              {/* Client Login - Only for existing users */}
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-2 border border-white/20 text-white rounded-full hover:bg-white/5 transition-all"
              >
                <User size={16} />
                <span className="text-sm font-medium">Client Login</span>
              </Link>

              <Link
                to="/contact"
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold rounded-full hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
              >
                Get Quote
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2 text-white"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className={`lg:hidden absolute top-full left-0 right-0 bg-slate-950/95 backdrop-blur-xl border-b border-white/10 transition-all duration-300 ${
          isMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}>
          <div className="px-4 py-6 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className={`block px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive(link.path) ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 space-y-2">
              <Link
                to="/tracking"
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-3 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl text-center font-medium"
              >
                Track Shipment
              </Link>
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-3 border border-white/20 text-white rounded-xl text-center font-medium"
              >
                Client Login
              </Link>
              <Link
                to="/contact"
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl text-center font-medium"
              >
                Get Quote
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-20">
        <Outlet context={{ companyInfo }} />
      </main>

      {/* Footer */}
      <footer className="relative bg-slate-900 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {/* Company Info */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                {companyInfo?.logo ? (
                  <img src={companyInfo.logo} alt={companyInfo.company_name} className="h-10 w-auto" />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Package className="text-white" size={20} />
                  </div>
                )}
                <h3 className="text-xl font-bold">{companyInfo?.company_name || 'Warehouse Co.'}</h3>
              </div>
              <p className="text-slate-400 mb-6 max-w-md leading-relaxed">
                {companyInfo?.about_mission || 'Professional warehousing and logistics services tailored to your business needs.'}
              </p>
              
              {/* Client Login in Footer */}
              <div className="p-4 bg-slate-800/50 border border-white/10 rounded-xl mb-4">
                <p className="text-sm text-slate-400 mb-2">Existing client?</p>
                <Link 
                  to="/login"
                  className="inline-flex items-center gap-2 text-white font-medium hover:text-cyan-400 transition-colors"
                >
                  <User size={16} />
                  Access your account
                </Link>
              </div>
              
              {/* 🆕 CORRECTED: SaaS Partner Link - Now uses React Router Link */}
              <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-xl">
                <p className="text-sm text-cyan-400 mb-2">Own a warehouse?</p>
                <Link 
                  to="/platform/signup"
                  className="inline-flex items-center gap-2 text-white font-medium hover:text-cyan-400 transition-colors group"
                >
                  Partner with us and get this system
                  <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-6">Services</h4>
              <ul className="space-y-4">
                {['Storage Solutions', 'Distribution', 'Fulfillment', 'Tracking'].map((item) => (
                  <li key={item}>
                    <Link to="/services" className="text-slate-400 hover:text-cyan-400 transition-colors">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-6">Contact</h4>
              <ul className="space-y-4 text-slate-400">
                {companyInfo?.contact_address && (
                  <li className="flex items-start gap-3">
                    <MapPin size={18} className="mt-1 text-cyan-500 flex-shrink-0" />
                    <span>{companyInfo.contact_address}</span>
                  </li>
                )}
                {companyInfo?.contact_phone && (
                  <li className="flex items-center gap-3">
                    <Phone size={18} className="text-cyan-500 flex-shrink-0" />
                    <a href={`tel:${companyInfo.contact_phone}`} className="hover:text-cyan-400 transition-colors">
                      {companyInfo.contact_phone}
                    </a>
                  </li>
                )}
                {companyInfo?.contact_email && (
                  <li className="flex items-center gap-3">
                    <Mail size={18} className="text-cyan-500 flex-shrink-0" />
                    <a href={`mailto:${companyInfo.contact_email}`} className="hover:text-cyan-400 transition-colors">
                      {companyInfo.contact_email}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-500 text-sm">
              &copy; {new Date().getFullYear()} {companyInfo?.company_name || 'Warehouse Co.'}. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-slate-500">
              <Link to="/privacy" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-slate-300 transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}