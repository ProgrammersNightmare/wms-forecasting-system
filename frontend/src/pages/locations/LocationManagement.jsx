import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  MapPin, 
  Edit2, 
  Trash2, 
  Eye,
  Phone,
  Mail,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { api } from '../../api/axios'
import { Loader } from '../../components/Loader'

export const LocationManagement = () => {
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  useEffect(() => {
    fetchLocations()
  }, [])

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations')
      setLocations(response.data.data || [])
    } catch (error) {
      console.error('Error fetching locations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this location?')) return
    
    try {
      await api.delete(`/locations/${id}`)
      setLocations(locations.filter(loc => loc.id !== id))
    } catch (error) {
      console.error('Error deleting location:', error)
      alert('Failed to delete location')
    }
  }

  const filteredLocations = locations.filter(location => 
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.state.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return <Loader />

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Locations</h1>
          <p className="text-white/60 mt-1">Manage warehouse locations and facilities</p>
        </div>
        <Link
          to="/dashboard/locations/create"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
        >
          <Plus size={20} />
          Add Location
        </Link>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={20} />
            <input
              type="text"
              placeholder="Search by name, city, or state..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">Location</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">Address</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">Contact</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">Status</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-white/60">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLocations.map((location) => (
                <tr key={location.id} className="hover:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center">
                        <MapPin className="text-teal-400" size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-white">{location.name}</p>
                        <p className="text-sm text-white/60">{location.managerName || 'No manager'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-white/80">{location.address}</p>
                    <p className="text-sm text-white/60">{location.city}, {location.state} {location.zipCode}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      {location.phone && (
                        <div className="flex items-center gap-2 text-sm text-white/70">
                          <Phone size={14} />
                          {location.phone}
                        </div>
                      )}
                      {location.email && (
                        <div className="flex items-center gap-2 text-sm text-white/70">
                          <Mail size={14} />
                          {location.email}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {location.isActive ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">
                        <CheckCircle size={12} />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs">
                        <XCircle size={12} />
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/dashboard/locations/${location.id}`}
                        className="p-2 text-white/60 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                        title="View"
                      >
                        <Eye size={18} />
                      </Link>
                      <Link
                        to={`/dashboard/locations/${location.id}/edit`}
                        className="p-2 text-white/60 hover:text-green-400 hover:bg-green-500/10 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(location.id)}
                        className="p-2 text-white/60 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLocations.length === 0 && (
          <div className="p-8 text-center">
            <MapPin className="mx-auto text-white/20 mb-4" size={48} />
            <p className="text-white/60">No locations found</p>
            <Link
              to="/dashboard/locations/create"
              className="inline-flex items-center gap-2 mt-4 text-blue-400 hover:text-blue-300"
            >
              <Plus size={18} />
              Add your first location
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}