import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { MapPin, Briefcase, Clock, ArrowLeft, Mail, Calendar, DollarSign, CheckCircle } from 'lucide-react'
import { publicAPI } from '../../api/axios'

export const PublicJobDetail = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchJob()
  }, [slug])

  const fetchJob = async () => {
    try {
      setLoading(true)
      const response = await publicAPI.getJobOpening(slug)
      setJob(response.data)
    } catch (error) {
      console.error('Failed to fetch job:', error)
      navigate('/jobs')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  if (!job) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 mb-4"
          >
            <ArrowLeft size={20} />
            Back to Jobs
          </Link>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-gray-500">
                <span className="flex items-center gap-1">
                  <Briefcase size={18} />
                  {job.department}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={18} />
                  {job.location}
                </span>
                <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full">
                  {job.type.replace('-', ' ').toUpperCase()}
                </span>
              </div>
            </div>
            <a
              href={`mailto:${job.application_email || 'careers@company.com'}?subject=Application for ${job.title}`}
              className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors text-center"
            >
              Apply Now
            </a>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <section className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About the Role</h2>
              <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: job.description }} />
            </section>

            {/* Responsibilities */}
            {job.responsibilities && (
              <section className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Responsibilities</h2>
                <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: job.responsibilities }} />
              </section>
            )}

            {/* Requirements */}
            <section className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Requirements</h2>
              <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: job.requirements }} />
            </section>

            {/* Benefits */}
            {job.benefits && (
              <section className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Benefits</h2>
                <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: job.benefits }} />
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Overview */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Job Overview</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Calendar className="text-green-600 mt-1" size={20} />
                  <div>
                    <p className="font-medium text-gray-900">Date Posted</p>
                    <p className="text-gray-500 text-sm">
                      {new Date(job.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </li>
                {job.deadline && (
                  <li className="flex items-start gap-3">
                    <Clock className="text-green-600 mt-1" size={20} />
                    <div>
                      <p className="font-medium text-gray-900">Application Deadline</p>
                      <p className="text-gray-500 text-sm">
                        {new Date(job.deadline).toLocaleDateString()}
                      </p>
                    </div>
                  </li>
                )}
                {job.salary_range && (
                  <li className="flex items-start gap-3">
                    <DollarSign className="text-green-600 mt-1" size={20} />
                    <div>
                      <p className="font-medium text-gray-900">Salary Range</p>
                      <p className="text-gray-500 text-sm">{job.salary_range}</p>
                    </div>
                  </li>
                )}
                <li className="flex items-start gap-3">
                  <Mail className="text-green-600 mt-1" size={20} />
                  <div>
                    <p className="font-medium text-gray-900">Contact Email</p>
                    <p className="text-gray-500 text-sm">
                      {job.application_email || 'careers@company.com'}
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Apply CTA */}
            <div className="bg-green-600 rounded-xl shadow-md p-6 text-white text-center">
              <h3 className="text-lg font-bold mb-2">Ready to Apply?</h3>
              <p className="text-green-100 mb-4 text-sm">
                Send your resume and cover letter to us.
              </p>
              <a
                href={`mailto:${job.application_email || 'careers@company.com'}?subject=Application for ${job.title}`}
                className="block w-full bg-white text-green-600 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors"
              >
                Apply via Email
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}