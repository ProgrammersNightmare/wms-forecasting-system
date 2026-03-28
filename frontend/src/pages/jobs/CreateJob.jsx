import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Briefcase } from 'lucide-react'
import { jobAPI } from '../../api/axios'

export const CreateJob = () => {
  const navigate = useNavigate()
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

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const generateSlug = (title) => {
    return title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }

  const handleTitleChange = (e) => {
    const title = e.target.value
    setFormData(prev => ({
      ...prev,
      title,
      slug: generateSlug(title)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      await jobAPI.createJob(formData)
      alert('Job opening created successfully!')
      navigate('/dashboard/jobs')
    } catch (error) {
      console.error('Failed to create job:', error)
      alert(error.response?.data?.message || 'Failed to create job')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/dashboard/jobs')}
          className="p-2 rounded-lg hover:bg-white/10"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-2xl font-bold">Create Job Opening</h2>
          <p className="text-white/60">Post a new job position</p>
        </div>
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
                onChange={handleTitleChange}
                required
                className="glass-input w-full"
                placeholder="e.g., Senior Warehouse Manager"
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
                placeholder="senior-warehouse-manager"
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
                placeholder="e.g., Operations"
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
                placeholder="e.g., New York, NY"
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
              placeholder="Describe the role and responsibilities..."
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
              placeholder="List required qualifications and skills..."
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
              placeholder="List key responsibilities..."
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
                placeholder="e.g., $50,000 - $70,000"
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
              placeholder="List benefits and perks..."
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
              placeholder="careers@company.com"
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
              {saving ? 'Creating...' : 'Create Job'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}