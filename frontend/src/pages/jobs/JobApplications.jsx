import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { 
  ArrowLeft, 
  Search, 
  Filter,
  User,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  FileText,
  Download
} from 'lucide-react'
import { api } from '../../api/axios'
import { Loader } from '../../components/Loader'

const statusColors = {
  new: 'bg-blue-500/20 text-blue-400',
  reviewing: 'bg-yellow-500/20 text-yellow-400',
  interview: 'bg-purple-500/20 text-purple-400',
  offered: 'bg-green-500/20 text-green-400',
  hired: 'bg-emerald-500/20 text-emerald-400',
  rejected: 'bg-red-500/20 text-red-400'
}

const statusLabels = {
  new: 'New',
  reviewing: 'Reviewing',
  interview: 'Interview',
  offered: 'Offered',
  hired: 'Hired',
  rejected: 'Rejected'
}

export const JobApplications = () => {
  const { jobId } = useParams()
  const [applications, setApplications] = useState([])
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedApplication, setSelectedApplication] = useState(null)

  useEffect(() => {
    fetchData()
  }, [jobId])

  const fetchData = async () => {
    try {
      if (jobId) {
        const [jobRes, appsRes] = await Promise.all([
          api.get(`/jobs/${jobId}`),
          api.get(`/jobs/${jobId}/applications`)
        ])
        setJob(jobRes.data.data)
        setApplications(appsRes.data.data || [])
      } else {
        const response = await api.get('/jobs/applications/all')
        setApplications(response.data.data || [])
      }
    } catch (error) {
      console.error('Error fetching applications:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id, newStatus) => {
    try {
      await api.put(`/jobs/applications/${id}/status`, { status: newStatus })
      setApplications(applications.map(app => 
        app.id === id ? { ...app, status: newStatus } : app
      ))
      if (selectedApplication?.id === id) {
        setSelectedApplication({ ...selectedApplication, status: newStatus })
      }
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Failed to update status')
    }
  }

  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      `${app.firstName} ${app.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter
    return matchesSearch && matchesStatus
  })

  if (loading) return <Loader />

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row justify-between items-start gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard/jobs"
            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">
              {job ? `Applications: ${job.title}` : 'All Applications'}
            </h1>
            <p className="text-white/60 mt-1">
              {applications.length} total application{applications.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Applications List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card rounded-xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                <input
                  type="text"
                  placeholder="Search applicants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter size={20} className="text-white/40" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="all" className="bg-gray-800">All Status</option>
                  <option value="new" className="bg-gray-800">New</option>
                  <option value="reviewing" className="bg-gray-800">Reviewing</option>
                  <option value="interview" className="bg-gray-800">Interview</option>
                  <option value="offered" className="bg-gray-800">Offered</option>
                  <option value="hired" className="bg-gray-800">Hired</option>
                  <option value="rejected" className="bg-gray-800">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filteredApplications.map((application) => (
              <div
                key={application.id}
                onClick={() => setSelectedApplication(application)}
                className={`glass-card rounded-xl p-4 cursor-pointer transition-all hover:bg-white/10 ${
                  selectedApplication?.id === application.id ? 'ring-2 ring-blue-500' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                      {application.firstName[0]}{application.lastName[0]}
                    </div>
                    <div>
                      <h3 className="font-medium text-white">
                        {application.firstName} {application.lastName}
                      </h3>
                      <p className="text-sm text-white/60">{application.email}</p>
                      {application.phone && (
                        <p className="text-sm text-white/60">{application.phone}</p>
                      )}
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[application.status]}`}>
                    {statusLabels[application.status]}
                  </span>
                </div>
                
                <div className="mt-3 flex items-center gap-4 text-sm text-white/60">
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    Applied {new Date(application.createdAt).toLocaleDateString()}
                  </span>
                  {application.Job && (
                    <span className="flex items-center gap-1">
                      <FileText size={14} />
                      {application.Job.title}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {filteredApplications.length === 0 && (
              <div className="text-center py-12">
                <User className="mx-auto text-white/20 mb-4" size={48} />
                <p className="text-white/60">No applications found</p>
              </div>
            )}
          </div>
        </div>

        {/* Application Detail */}
        <div className="lg:col-span-1">
          {selectedApplication ? (
            <div className="glass-card rounded-xl p-6 sticky top-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-2xl">
                  {selectedApplication.firstName[0]}{selectedApplication.lastName[0]}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {selectedApplication.firstName} {selectedApplication.lastName}
                  </h2>
                  <p className="text-white/60">{selectedApplication.email}</p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                {selectedApplication.phone && (
                  <div className="flex items-center gap-3 text-white/80">
                    <Phone size={18} className="text-white/40" />
                    {selectedApplication.phone}
                  </div>
                )}
                
                <div className="flex items-center gap-3 text-white/80">
                  <Mail size={18} className="text-white/40" />
                  {selectedApplication.email}
                </div>

                <div className="flex items-center gap-3 text-white/80">
                  <Calendar size={18} className="text-white/40" />
                  Applied on {new Date(selectedApplication.createdAt).toLocaleDateString()}
                </div>

                {selectedApplication.Job && (
                  <div className="flex items-center gap-3 text-white/80">
                    <FileText size={18} className="text-white/40" />
                    For: {selectedApplication.Job.title}
                  </div>
                )}
              </div>

              {selectedApplication.coverLetter && (
                <div className="mb-6">
                  <h3 className="font-medium text-white mb-2">Cover Letter</h3>
                  <p className="text-sm text-white/70 whitespace-pre-wrap">
                    {selectedApplication.coverLetter}
                  </p>
                </div>
              )}

              {selectedApplication.experience && (
                <div className="mb-6">
                  <h3 className="font-medium text-white mb-2">Experience</h3>
                  <p className="text-sm text-white/70 whitespace-pre-wrap">
                    {selectedApplication.experience}
                  </p>
                </div>
              )}

              {selectedApplication.skills && (
                <div className="mb-6">
                  <h3 className="font-medium text-white mb-2">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedApplication.skills.split(',').map((skill, i) => (
                      <span key={i} className="px-2 py-1 bg-white/10 rounded text-sm text-white/80">
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-white/10 pt-4">
                <h3 className="font-medium text-white mb-3">Update Status</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <button
                      key={value}
                      onClick={() => updateStatus(selectedApplication.id, value)}
                      disabled={selectedApplication.status === value}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedApplication.status === value
                          ? statusColors[value]
                          : 'bg-white/5 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {selectedApplication.resumeUrl && (
                <a
                  href={selectedApplication.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                >
                  <Download size={18} />
                  Download Resume
                </a>
              )}
            </div>
          ) : (
            <div className="glass-card rounded-xl p-8 text-center">
              <Eye className="mx-auto text-white/20 mb-4" size={48} />
              <p className="text-white/60">Select an application to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}