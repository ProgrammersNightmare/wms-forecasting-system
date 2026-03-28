import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Layers, 
  Edit2, 
  Trash2, 
  Eye,
  CheckCircle,
  XCircle,
  Star
} from 'lucide-react'
import { api } from '../../api/axios'
import { Loader } from '../../components/Loader'

export const ServiceManagement = () => {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      const response = await api.get('/services')
      setServices(response.data.data || [])
    } catch (error) {
      console.error('Error fetching services:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return
    
    try {
      await api.delete(`/services/${id}`)
      setServices(services.filter(s => s.id !== id))
    } catch (error) {
      console.error('Error deleting service:', error)
      alert('Failed to delete service')
    }
  }

  const filteredServices = services.filter(service => 
    service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return <Loader />

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Services</h1>
          <p className="text-white/60 mt-1">Manage services offered to clients</p>
        </div>
        <Link
          to="/dashboard/services/create"
          className="flex items-center gap-2 px-4 py-2 bg-pink-600 hover:bg-pink-500 text-white rounded-lg transition-colors"
        >
          <Plus size={20} />
          Add Service
        </Link>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={20} />
            <input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-pink-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {filteredServices.map((service) => (
            <div key={service.id} className="glass-card rounded-lg overflow-hidden group">
              <div className="h-32 bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center relative">
                {service.imageUrl ? (
                  <img 
                    src={service.imageUrl} 
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Layers className="text-pink-400" size={48} />
                )}
                <div className="absolute top-2 right-2 flex gap-1">
                  {service.isFeatured && (
                    <span className="p-1 bg-yellow-500/20 text-yellow-400 rounded">
                      <Star size={14} />
                    </span>
                  )}
                  {service.isActive ? (
                    <span className="p-1 bg-green-500/20 text-green-400 rounded">
                      <CheckCircle size={14} />
                    </span>
                  ) : (
                    <span className="p-1 bg-red-500/20 text-red-400 rounded">
                      <XCircle size={14} />
                    </span>
                  )}
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-semibold text-white mb-1">{service.title}</h3>
                <p className="text-sm text-white/60 line-clamp-2 mb-3">
                  {service.shortDescription || service.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">Order: {service.displayOrder}</span>
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/services/${service.slug}`}
                      target="_blank"
                      className="p-1.5 text-white/60 hover:text-pink-400 hover:bg-pink-500/10 rounded transition-colors"
                      title="View"
                    >
                      <Eye size={16} />
                    </Link>
                    <Link
                      to={`/dashboard/services/${service.id}/edit`}
                      className="p-1.5 text-white/60 hover:text-green-400 hover:bg-green-500/10 rounded transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={16} />
                    </Link>
                    <button
                      onClick={() => handleDelete(service.id)}
                      className="p-1.5 text-white/60 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="p-8 text-center">
            <Layers className="mx-auto text-white/20 mb-4" size={48} />
            <p className="text-white/60">No services found</p>
            <Link
              to="/dashboard/services/create"
              className="inline-flex items-center gap-2 mt-4 text-pink-400 hover:text-pink-300"
            >
              <Plus size={18} />
              Add your first service
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}