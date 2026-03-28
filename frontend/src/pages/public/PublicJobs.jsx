import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Briefcase, Clock, ArrowRight, Search, Building2, Heart, Award, Users, TrendingUp } from 'lucide-react'
import { publicAPI } from '../../api/axios'

const demoJobs = [
  {
    id: 1,
    title: 'Warehouse Associate',
    department: 'Operations',
    location: 'Los Angeles, CA',
    type: 'full-time',
    salary_range: '$18 - $22/hour',
    description: 'Join our warehouse team handling receiving, storage, and order fulfillment.',
    slug: 'warehouse-associate-la',
    status: 'active'
  },
  {
    id: 2,
    title: 'Forklift Operator',
    department: 'Operations',
    location: 'Newark, NJ',
    type: 'full-time',
    salary_range: '$20 - $25/hour',
    description: 'Operate forklifts and other material handling equipment safely and efficiently.',
    slug: 'forklift-operator-nj',
    status: 'active'
  },
  {
    id: 3,
    title: 'Logistics Coordinator',
    department: 'Corporate',
    location: 'Chicago, IL',
    type: 'full-time',
    salary_range: '$55k - $70k/year',
    description: 'Coordinate shipments, manage carrier relationships, and optimize routes.',
    slug: 'logistics-coordinator-chi',
    status: 'active'
  }
]

const benefits = [
  { icon: Heart, title: 'Health & Wellness', description: 'Medical, dental, and vision coverage' },
  { icon: Award, title: 'Career Growth', description: 'Training programs and advancement' },
  { icon: Users, title: 'Team Culture', description: 'Collaborative environment' },
  { icon: TrendingUp, title: 'Competitive Pay', description: 'Above-market wages' }
]

export const PublicJobs = () => {
  const [jobs, setJobs] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('')

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      const response = await publicAPI.getJobOpenings()
      const allJobs = response.data || []
      if (allJobs.length > 0) {
        setJobs(allJobs)
        setDepartments([...new Set(allJobs.map(job => job.department))])
      } else {
        setJobs(demoJobs)
        setDepartments([...new Set(demoJobs.map(job => job.department))])
      }
    } catch (error) {
      setJobs(demoJobs)
      setDepartments([...new Set(demoJobs.map(job => job.department))])
    } finally {
      setLoading(false)
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDept = !selectedDepartment || job.department === selectedDepartment
    return matchesSearch && matchesDept && job.status !== 'closed'
  })

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      {/* Hero */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-600/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Join Our{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
              Team
            </span>
          </h1>
          <p className="text-xl text-slate-400 mb-8">
            Build your career with a leading logistics company
          </p>
          <div className="flex justify-center gap-8">
            <div>
              <div className="text-3xl font-bold text-white">{jobs.length}+</div>
              <div className="text-sm text-slate-500">Open Positions</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">{departments.length}</div>
              <div className="text-sm text-slate-500">Departments</div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 border-y border-white/5 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Why Work With Us</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 flex items-center justify-center mx-auto mb-4">
                  <benefit.icon className="text-cyan-400" size={28} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{benefit.title}</h3>
                <p className="text-slate-400 text-sm">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Jobs */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-12">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input
                type="text"
                placeholder="Search positions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-white/10 rounded-full text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedDepartment('')}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  !selectedDepartment
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                    : 'bg-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                All
              </button>
              {departments.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDepartment(dept)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    selectedDepartment === dept
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          {/* Job List */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-20">
              <Building2 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg">No open positions found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/careers/${job.slug}`}
                  className="group block bg-slate-900 rounded-2xl p-6 border border-white/10 hover:border-cyan-500/30 transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">
                          {job.title}
                        </h2>
                        <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs font-semibold rounded-full">
                          {job.type?.replace('-', ' ').toUpperCase()}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-slate-400 text-sm">
                        <span className="flex items-center gap-1">
                          <Briefcase size={16} />
                          {job.department}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin size={16} />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1 text-emerald-400">
                          <Clock size={16} />
                          {job.salary_range}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-slate-500 text-sm">Apply now</span>
                      <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center group-hover:bg-cyan-500 transition-colors">
                        <ArrowRight className="text-cyan-400 group-hover:text-white" size={18} />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}