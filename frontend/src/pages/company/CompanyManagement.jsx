import { useState, useEffect } from 'react'
import { Save, Building2, Image, Globe, Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram, Hash } from 'lucide-react'
import { companyAPI } from '../../api/axios'

export const CompanyManagement = () => {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('general')
  
  const [formData, setFormData] = useState({
    company_name: '',
    tagline: '',
    logo: '',
    about_history: '',
    about_mission: '',
    about_vision: '',
    about_values: '',
    contact_address: '',
    contact_city: '',
    contact_country: '',
    contact_phone: '',
    contact_email: '',
    contact_map_url: '',
    social_facebook: '',
    social_twitter: '',
    social_linkedin: '',
    social_instagram: '',
    meta_title: '',
    meta_description: ''
  })

  useEffect(() => {
    fetchCompanyInfo()
  }, [])

  const fetchCompanyInfo = async () => {
    try {
      const response = await companyAPI.getCompanyInfo()
      setFormData(prev => ({ ...prev, ...response.data }))
    } catch (error) {
      console.error('Failed to fetch company info:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      await companyAPI.updateCompanyInfo(formData)
      alert('Company information updated successfully!')
    } catch (error) {
      console.error('Failed to update company info:', error)
      alert('Failed to update company information')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const tabs = [
    { id: 'general', label: 'General', icon: Building2, color: 'blue' },
    { id: 'about', label: 'About Us', icon: Globe, color: 'green' },
    { id: 'contact', label: 'Contact', icon: MapPin, color: 'orange' },
    { id: 'social', label: 'Social Media', icon: Mail, color: 'pink' },
    { id: 'seo', label: 'SEO', icon: Hash, color: 'purple' },
  ]

  const getTabStyles = (tabId, color) => {
    const isActive = activeTab === tabId
    
    const colors = {
      blue: {
        active: 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-2 ring-blue-400',
        inactive: 'bg-slate-800/50 text-slate-400 hover:bg-blue-600/20 hover:text-blue-400 border border-slate-700 hover:border-blue-500/50'
      },
      green: {
        active: 'bg-green-600 text-white shadow-lg shadow-green-600/30 ring-2 ring-green-400',
        inactive: 'bg-slate-800/50 text-slate-400 hover:bg-green-600/20 hover:text-green-400 border border-slate-700 hover:border-green-500/50'
      },
      orange: {
        active: 'bg-orange-600 text-white shadow-lg shadow-orange-600/30 ring-2 ring-orange-400',
        inactive: 'bg-slate-800/50 text-slate-400 hover:bg-orange-600/20 hover:text-orange-400 border border-slate-700 hover:border-orange-500/50'
      },
      pink: {
        active: 'bg-pink-600 text-white shadow-lg shadow-pink-600/30 ring-2 ring-pink-400',
        inactive: 'bg-slate-800/50 text-slate-400 hover:bg-pink-600/20 hover:text-pink-400 border border-slate-700 hover:border-pink-500/50'
      },
      purple: {
        active: 'bg-purple-600 text-white shadow-lg shadow-purple-600/30 ring-2 ring-purple-400',
        inactive: 'bg-slate-800/50 text-slate-400 hover:bg-purple-600/20 hover:text-purple-400 border border-slate-700 hover:border-purple-500/50'
      }
    }

    const baseStyles = `
      relative flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm
      transition-all duration-300 ease-out cursor-pointer
      transform hover:scale-105 active:scale-95
    `

    return `${baseStyles} ${isActive ? colors[color].active : colors[color].inactive}`
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">Company Information</h2>
        <p className="text-white/60">Manage your company details and public information</p>
      </div>

      {/* Modern Tab Navigation */}
      {/* Tab Navigation - FULL WIDTH */}
      <div className="mb-8">
        <div className="grid grid-cols-5 gap-3 p-2 bg-slate-900/50 rounded-2xl border border-white/10 backdrop-blur-sm">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={getTabStyles(tab.id, tab.color) + ' justify-center'}
              >
                <div className={`
                  p-1.5 rounded-lg transition-colors
                  ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-700/50'}
                `}>
                  <Icon size={18} />
                </div>
                <span>{tab.label}</span>
                
                {activeTab === tab.id && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-pulse" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* General Tab */}
        {activeTab === 'general' && (
          <div className="glass-card space-y-6 animate-fadeIn">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
              <div className="p-2 bg-blue-600/20 rounded-lg">
                <Building2 className="text-blue-400" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold">General Information</h3>
                <p className="text-sm text-white/50">Basic company details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Company Name *</label>
                <input
                  type="text"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleChange}
                  required
                  className="glass-input w-full"
                  placeholder="Your Company Name"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Tagline</label>
                <input
                  type="text"
                  name="tagline"
                  value={formData.tagline}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="Your company tagline"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-white/80 flex items-center gap-2">
                <Image size={16} />
                Logo URL
              </label>
              <input
                type="url"
                name="logo"
                value={formData.logo}
                onChange={handleChange}
                className="glass-input w-full"
                placeholder="https://example.com/logo.png"
              />
              {formData.logo && (
                <div className="mt-4 p-4 bg-slate-800/50 rounded-xl border border-white/10 inline-block">
                  <img
                    src={formData.logo}
                    alt="Company Logo"
                    className="h-24 object-contain rounded-lg"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'block'
                    }}
                  />
                  <div className="hidden text-red-400 text-sm">Failed to load image</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* About Us Tab */}
        {activeTab === 'about' && (
          <div className="glass-card space-y-6 animate-fadeIn">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
              <div className="p-2 bg-green-600/20 rounded-lg">
                <Globe className="text-green-400" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold">About Us</h3>
                <p className="text-sm text-white/50">Company story and mission</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Company History</label>
                <textarea
                  name="about_history"
                  value={formData.about_history}
                  onChange={handleChange}
                  rows={6}
                  className="glass-input w-full resize-none"
                  placeholder="Tell the story of your company..."
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Mission Statement</label>
                <textarea
                  name="about_mission"
                  value={formData.about_mission}
                  onChange={handleChange}
                  rows={6}
                  className="glass-input w-full resize-none"
                  placeholder="Our mission is to..."
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Vision</label>
                <textarea
                  name="about_vision"
                  value={formData.about_vision}
                  onChange={handleChange}
                  rows={6}
                  className="glass-input w-full resize-none"
                  placeholder="Our vision is to..."
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Core Values</label>
                <textarea
                  name="about_values"
                  value={formData.about_values}
                  onChange={handleChange}
                  rows={6}
                  className="glass-input w-full resize-none"
                  placeholder="List your core values..."
                />
              </div>
            </div>
          </div>
        )}

        {/* Contact Tab */}
        {activeTab === 'contact' && (
          <div className="glass-card space-y-6 animate-fadeIn">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
              <div className="p-2 bg-orange-600/20 rounded-lg">
                <MapPin className="text-orange-400" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Contact Information</h3>
                <p className="text-sm text-white/50">How customers can reach you</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-white/80 flex items-center gap-2">
                <MapPin size={16} />
                Street Address
              </label>
              <input
                type="text"
                name="contact_address"
                value={formData.contact_address}
                onChange={handleChange}
                className="glass-input w-full"
                placeholder="123 Main Street"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">City</label>
                <input
                  type="text"
                  name="contact_city"
                  value={formData.contact_city}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="New York"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Country</label>
                <input
                  type="text"
                  name="contact_country"
                  value={formData.contact_country}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="USA"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80 flex items-center gap-2">
                  <Phone size={16} />
                  Phone
                </label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80 flex items-center gap-2">
                  <Mail size={16} />
                  Email Address
                </label>
                <input
                  type="email"
                  name="contact_email"
                  value={formData.contact_email}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="contact@company.com"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Google Maps URL</label>
                <input
                  type="url"
                  name="contact_map_url"
                  value={formData.contact_map_url}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="https://www.google.com/maps/embed?..."
                />
              </div>
            </div>
          </div>
        )}

        {/* Social Media Tab */}
        {activeTab === 'social' && (
          <div className="glass-card space-y-6 animate-fadeIn">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
              <div className="p-2 bg-pink-600/20 rounded-lg">
                <Mail className="text-pink-400" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Social Media</h3>
                <p className="text-sm text-white/50">Connect with your audience</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80 flex items-center gap-2">
                  <Facebook size={16} className="text-blue-500" />
                  Facebook
                </label>
                <input
                  type="url"
                  name="social_facebook"
                  value={formData.social_facebook}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="https://facebook.com/yourcompany"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80 flex items-center gap-2">
                  <Twitter size={16} className="text-sky-400" />
                  Twitter
                </label>
                <input
                  type="url"
                  name="social_twitter"
                  value={formData.social_twitter}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="https://twitter.com/yourcompany"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80 flex items-center gap-2">
                  <Linkedin size={16} className="text-blue-600" />
                  LinkedIn
                </label>
                <input
                  type="url"
                  name="social_linkedin"
                  value={formData.social_linkedin}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="https://linkedin.com/company/yourcompany"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80 flex items-center gap-2">
                  <Instagram size={16} className="text-pink-500" />
                  Instagram
                </label>
                <input
                  type="url"
                  name="social_instagram"
                  value={formData.social_instagram}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="https://instagram.com/yourcompany"
                />
              </div>
            </div>
          </div>
        )}

        {/* SEO Tab */}
        {activeTab === 'seo' && (
          <div className="glass-card space-y-6 animate-fadeIn">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
              <div className="p-2 bg-purple-600/20 rounded-lg">
                <Hash className="text-purple-400" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold">SEO Settings</h3>
                <p className="text-sm text-white/50">Search engine optimization</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Meta Title</label>
                <input
                  type="text"
                  name="meta_title"
                  value={formData.meta_title}
                  onChange={handleChange}
                  className="glass-input w-full"
                  placeholder="Page title for search engines"
                />
                <p className="text-xs text-white/40">Recommended: 50-60 characters</p>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-white/80">Meta Description</label>
                <textarea
                  name="meta_description"
                  value={formData.meta_description}
                  onChange={handleChange}
                  rows={4}
                  className="glass-input w-full resize-none"
                  placeholder="Brief description for search engine results..."
                />
                <p className="text-xs text-white/40">Recommended: 150-160 characters</p>
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end pt-6 border-t border-white/10">
          <button
            type="submit"
            disabled={saving}
            className="glass-button flex items-center gap-2 disabled:opacity-50 px-6 py-3 text-base"
          >
            <Save size={20} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}