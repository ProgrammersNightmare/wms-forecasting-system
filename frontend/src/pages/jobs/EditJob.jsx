import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import { jobAPI } from '../../api/axios'

export const EditJob = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    department: '',
    location: '',
    type: 'full-time',
    description: '',
    requirements: '',
    responsibilities: '',
    salary_range: '',
    benefits: '',
    application_email: '',
    deadline: '',
    status: 'open'
  })

  useEffect(() => {
    fetchJob()
  }, [id])

  const fetchJob = async () => {
    try {
      const response = await jobAPI.getAllJobsAdmin()
      // ✅ FIXED: Better ID matching (handles both string and number IDs)
      const jobId = parseInt(id)
      const job = response.data.find(j => j.id === jobId || j.id === id)
      
      if (!job) {
        alert('Job not found')
        navigate('/dashboard/jobs')
        return
      }

      setFormData({
        title: job.title,
        slug: job.slug,
        department: job.department,
        location: job.location,
        type: job.type,
        description: job.description,
        requirements: job.requirements,
        responsibilities: job.responsibilities || '',
        salary_range: job.salary_range || '',
        benefits: job.benefits || '',
        application_email: job.application_email || '',
        deadline: job.deadline ? job.deadline.split('T')[0] : '',
        status: job.status
      })
    } catch (error) {
      console.error('Failed to fetch job:', error)
      alert('Failed to load job')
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
      // ✅ FIXED: Parse ID to integer before sending
      await jobAPI.updateJob(parseInt(id), formData)
      alert('Job updated successfully!')
      navigate('/dashboard/jobs')
    } catch (error) {
      console.error('Failed to update job:', error)
      alert(error.response?.data?.message || 'Failed to update job')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this job?')) return
    
    try {
      // ✅ FIXED: Parse ID to integer before sending
      await jobAPI.deleteJob(parseInt(id))
      alert('Job deleted successfully')
      navigate('/dashboard/jobs')
    } catch (error) {
      console.error('Failed to delete job:', error)
      alert('Failed to delete job')
    }
  }

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/jobs')}
            className="p-2 rounded-lg hover:bg-white/10"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold">Edit Job Opening</h2>
            <p className="text-white/60">Update job position details</p>
          </div>
        </div>
        <button
          onClick={handleDelete}
          className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/30 flex items-center gap-2"
        >
          <Trash2 size={18} />
          Delete
        </button>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl">
        <div className="glass-card space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Job Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="glass-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Slug *</label>
              <input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                required
                className="glass-input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Department *</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
                className="glass-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                className="glass-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Job Type *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="glass-input w-full"
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-2">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="glass-input w-full"
            >
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="on-hold">On Hold</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Job Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={5}
              className="glass-input w-full resize-none"
            />
          </div>

          {/* Requirements */}
          <div>
            <label className="block text-sm font-medium mb-2">Requirements *</label>
            <textarea
              name="requirements"
              value={formData.requirements}
              onChange={handleChange}
              required
              rows={5}
              className="glass-input w-full resize-none"
            />
          </div>

          {/* Responsibilities */}
          <div>
            <label className="block text-sm font-medium mb-2">Responsibilities</label>
            <textarea
              name="responsibilities"
              value={formData.responsibilities}
              onChange={handleChange}
              rows={5}
              className="glass-input w-full resize-none"
            />
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Salary Range</label>
              <input
                type="text"
                name="salary_range"
                value={formData.salary_range}
                onChange={handleChange}
                className="glass-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Application Deadline</label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className="glass-input w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Benefits</label>
            <textarea
              name="benefits"
              value={formData.benefits}
              onChange={handleChange}
              rows={3}
              className="glass-input w-full resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Application Email</label>
            <input
              type="email"
              name="application_email"
              value={formData.application_email}
              onChange={handleChange}
              className="glass-input w-full"
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => navigate('/dashboard/jobs')}
              className="glass-button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="glass-button flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}