import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { 
  ArrowLeft, 
  Save,
  Star
} from 'lucide-react'
import { api } from '../../api/axios'
import { Loader } from '../../components/Loader'

export const EditTestimonial = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    clientName: '',
    clientTitle: '',
    clientCompany: '',
    content: '',
    rating: 5,
    clientImageUrl: '',
    companyLogoUrl: '',
    projectType: '',
    displayOrder: 0,
    isActive: true,
    isFeatured: false
  })

  useEffect(() => {
    fetchTestimonial()
  }, [id])

  const fetchTestimonial = async () => {
    try {
      const response = await api.get(`/testimonials/${id}`)
      const testimonial = response.data.data
      setFormData({
        clientName: testimonial.clientName || '',
        clientTitle: testimonial.clientTitle || '',
        clientCompany: testimonial.clientCompany || '',
        content: testimonial.content || '',
        rating: testimonial.rating || 5,
        clientImageUrl: testimonial.clientImageUrl || '',
        companyLogoUrl: testimonial.companyLogoUrl || '',
        projectType: testimonial.projectType || '',
        displayOrder: testimonial.displayOrder || 0,
        isActive: testimonial.isActive,
        isFeatured: testimonial.isFeatured
      })
    } catch (error) {
      console.error('Error fetching testimonial:', error)
      alert('Failed to load testimonial')
      navigate('/dashboard/testimonials')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseInt(value) || 0 : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      await api.put(`/testimonials/${id}`, formData)
      navigate('/dashboard/testimonials')
    } catch (error) {
      console.error('Error updating testimonial:', error)
      alert('Failed to update testimonial')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/dashboard/testimonials')}
          className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Edit Testimonial</h1>
          <p className="text-white/60">Update testimonial details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-white/80 mb-2">
              Client Name *
            </label>
            <input
              type="text"
              name="clientName"
              value={formData.clientName}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Title / Position
            </label>
            <input
              type="text"
              name="clientTitle"
              value={formData.clientTitle}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Company
            </label>
            <input
              type="text"
              name="clientCompany"
              value={formData.clientCompany}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-white/80 mb-2">
              Testimonial Content *
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              rows={4}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Rating *
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                name="rating"
                min="1"
                max="5"
                value={formData.rating}
                onChange={handleChange}
                required
                className="w-20 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
              />
              <div className="flex gap-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    size={20}
                    className={i < formData.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Project Type
            </label>
            <input
              type="text"
              name="projectType"
              value={formData.projectType}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Client Photo URL
            </label>
            <input
              type="url"
              name="clientImageUrl"
              value={formData.clientImageUrl}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Company Logo URL
            </label>
            <input
              type="url"
              name="companyLogoUrl"
              value={formData.companyLogoUrl}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Display Order
            </label>
            <input
              type="number"
              name="displayOrder"
              value={formData.displayOrder}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="md:col-span-2 flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="w-4 h-4 rounded border-white/10 bg-white/5 text-orange-600 focus:ring-orange-500"
              />
              <span className="text-white/80">Active Testimonial</span>
            </label>
            
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
                className="w-4 h-4 rounded border-white/10 bg-white/5 text-orange-600 focus:ring-orange-500"
              />
              <span className="text-white/80">Featured on Homepage</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => navigate('/dashboard/testimonials')}
            className="px-6 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            <Save size={20} />
            {saving ? 'Saving...' : 'Update Testimonial'}
          </button>
        </div>
      </form>
    </div>
  )
}