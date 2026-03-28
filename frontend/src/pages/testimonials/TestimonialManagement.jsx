import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Star, 
  Edit2, 
  Trash2, 
  Eye,
  CheckCircle,
  XCircle,
  Quote
} from 'lucide-react'
import { api } from '../../api/axios'
import { Loader } from '../../components/Loader'

export const TestimonialManagement = () => {
  const [testimonials, setTestimonials] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchTestimonials()
  }, [])

  const fetchTestimonials = async () => {
    try {
      const response = await api.get('/testimonials')
      setTestimonials(response.data.data || [])
    } catch (error) {
      console.error('Error fetching testimonials:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this testimonial?')) return
    
    try {
      await api.delete(`/testimonials/${id}`)
      setTestimonials(testimonials.filter(t => t.id !== id))
    } catch (error) {
      console.error('Error deleting testimonial:', error)
      alert('Failed to delete testimonial')
    }
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
      />
    ))
  }

  const filteredTestimonials = testimonials.filter(t => 
    t.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.clientCompany?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.content.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return <Loader />

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Testimonials</h1>
          <p className="text-white/60 mt-1">Manage client testimonials and reviews</p>
        </div>
        <Link
          to="/dashboard/testimonials/create"
          className="flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg transition-colors"
        >
          <Plus size={20} />
          Add Testimonial
        </Link>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={20} />
            <input
              type="text"
              placeholder="Search testimonials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {filteredTestimonials.map((testimonial) => (
            <div key={testimonial.id} className="glass-card rounded-lg p-4 relative">
              <div className="absolute top-2 right-2 flex gap-1">
                {testimonial.isFeatured && (
                  <span className="p-1 bg-yellow-500/20 text-yellow-400 rounded" title="Featured">
                    <Star size={14} className="fill-yellow-400" />
                  </span>
                )}
                {testimonial.isActive ? (
                  <span className="p-1 bg-green-500/20 text-green-400 rounded">
                    <CheckCircle size={14} />
                  </span>
                ) : (
                  <span className="p-1 bg-red-500/20 text-red-400 rounded">
                    <XCircle size={14} />
                  </span>
                )}
              </div>

              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {testimonial.clientImageUrl ? (
                    <img 
                      src={testimonial.clientImageUrl} 
                      alt={testimonial.clientName}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    testimonial.clientName[0]
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">{testimonial.clientName}</h3>
                  <p className="text-sm text-white/60 truncate">
                    {testimonial.clientTitle || 'Client'}
                  </p>
                  {testimonial.clientCompany && (
                    <p className="text-xs text-white/40 truncate">{testimonial.clientCompany}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 mb-3">
                {renderStars(testimonial.rating)}
              </div>

              <div className="relative mb-4">
                <Quote className="absolute -top-2 -left-1 text-white/10" size={20} />
                <p className="text-sm text-white/80 line-clamp-3 pl-4">
                  {testimonial.content}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-xs text-white/40">
                  {new Date(testimonial.createdAt).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-1">
                  <Link
                    to={`/dashboard/testimonials/${testimonial.id}/edit`}
                    className="p-1.5 text-white/60 hover:text-green-400 hover:bg-green-500/10 rounded transition-colors"
                    title="Edit"
                  >
                    <Edit2 size={16} />
                  </Link>
                  <button
                    onClick={() => handleDelete(testimonial.id)}
                    className="p-1.5 text-white/60 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTestimonials.length === 0 && (
          <div className="p-8 text-center">
            <Quote className="mx-auto text-white/20 mb-4" size={48} />
            <p className="text-white/60">No testimonials found</p>
            <Link
              to="/dashboard/testimonials/create"
              className="inline-flex items-center gap-2 mt-4 text-orange-400 hover:text-orange-300"
            >
              <Plus size={18} />
              Add your first testimonial
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}