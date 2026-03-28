import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, Trash2, Eye, Briefcase, MapPin, Clock, Search } from 'lucide-react'
import { jobAPI, publicAPI } from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from '../../components/Loader'

export const JobManagement = () => {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const { hasRole } = useAuth()

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      setLoading(true)
      const response = await jobAPI.getAllJobsAdmin()
      setJobs(response.data || [])
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job opening?')) return
    
    try {
      await jobAPI.deleteJob(id)
      fetchJobs()
    } catch (error) {
      console.error('Failed to delete job:', error)
      alert('Failed to delete job')
    }
  }

  const filteredJobs = jobs.filter(job => {
    if (filter !== 'all' && job.status !== filter) return false
    if (searchQuery) {
      return job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
             job.department.toLowerCase().includes(searchQuery.toLowerCase())
    }
    return true
  })

  if (loading) return <PageLoader />

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold">Job Management</h2>
          <p className="text-white/60">Manage job openings and applications</p>
        </div>
        <Link
          to="/dashboard/jobs/create"
          className="glass-button flex items-center gap-2"
        >
          <Plus size={18} />
          New Job Opening
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-white/40" size={18} />
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-input w-full pl-10"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'open', 'closed', 'on-hold'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                  filter === status
                    ? 'bg-green-600 text-white'
                    : 'glass-button-secondary'
                }`}
              >
                {status.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        {filteredJobs.length === 0 ? (
          <div className="glass-card p-12 text-center text-white/50">
            <Briefcase className="mx-auto h-16 w-16 mb-4 opacity-30" />
            <p>No job openings found.</p>
            <p className="text-sm mt-2">Create your first job posting!</p>
          </div>
        ) : (
          filteredJobs.map((job) => (
            <div key={job.id} className="glass-card hover:shadow-lg transition-shadow">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold">{job.title}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      job.status === 'open' ? 'bg-green-500/20 text-green-400' :
                      job.status === 'closed' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {job.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-white/60 text-sm">
                    <span className="flex items-center gap-1">
                      <Briefcase size={14} />
                      {job.department}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {job.type.replace('-', ' ')}
                    </span>
                    {job.salary_range && (
                      <span className="text-green-400">{job.salary_range}</span>
                    )}
                  </div>
                  <p className="text-white/50 text-sm mt-2 line-clamp-2">{job.description}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <a
                    href={`/jobs/${job.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg hover:bg-white/10 text-blue-400"
                    title="View on site"
                  >
                    <Eye size={18} />
                  </a>
                  <Link
                    to={`/dashboard/jobs/edit/${job.id}`}
                    className="p-2 rounded-lg hover:bg-white/10 text-green-400"
                    title="Edit"
                  >
                    <Edit2 size={18} />
                  </Link>
                  <button
                    onClick={() => handleDelete(job.id)}
                    className="p-2 rounded-lg hover:bg-white/10 text-red-400"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}