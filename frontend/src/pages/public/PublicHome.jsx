import { Link } from 'react-router-dom'
import { ArrowRight, Package, Truck, Warehouse, Search, Phone, CheckCircle, User, Star, Quote } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { api } from '../../api/axios'

// Import your local assets
import warehouseImg from '../../assets/leveraging-warehouse-management-system-illustration.png'
import distributionImg from '../../assets/distributionsoftware.png'
import aiInventoryImg from '../../assets/Leveraging-Artificial-Intelligence-to-Optimize-E-commerce-Inventory-Management-Image-raw.png'

// Fallback testimonials in case API fails
const fallbackTestimonials = [
  {
    id: 1,
    clientName: "John Smith",
    clientTitle: "Operations Manager",
    clientCompany: "Acme Logistics",
    content: "WMS Warehouse has transformed our supply chain. Their real-time tracking and efficient fulfillment have reduced our delivery times by 40%.",
    rating: 5
  },
  {
    id: 2,
    clientName: "Sarah Johnson",
    clientTitle: "CEO",
    clientCompany: "FastTrack Retail",
    content: "The team at WMS Warehouse provides exceptional service. Their 24/7 operations and accuracy rate have been game-changers for our business.",
    rating: 5
  },
  {
    id: 3,
    clientName: "Michael Chen",
    clientTitle: "Supply Chain Director",
    clientCompany: "GlobalTech Industries",
    content: "We've partnered with WMS Warehouse for 3 years. Their climate-controlled storage and distribution network is top-notch.",
    rating: 5
  }
]

export const PublicHome = () => {
  const { companyInfo } = useOutletContext()
  const [trackingId, setTrackingId] = useState('')
  const [testimonials, setTestimonials] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch both in parallel
      const [testimonialsRes, servicesRes] = await Promise.all([
        api.get('/testimonials/public/featured').catch(err => {
          console.log('Testimonials API error:', err)
          return { data: { data: [] } }
        }),
        api.get('/services/public/featured').catch(err => {
          console.log('Services API error:', err)
          return { data: { data: [] } }
        })
      ])

      const fetchedTestimonials = testimonialsRes.data.data || []
      console.log('Fetched testimonials:', fetchedTestimonials)
      
      // Use fetched testimonials or fallback
      setTestimonials(fetchedTestimonials.length > 0 ? fetchedTestimonials : fallbackTestimonials)
      setServices(servicesRes.data.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
      setTestimonials(fallbackTestimonials)
    } finally {
      setLoading(false)
    }
  }

  const defaultServices = [
    {
      icon: Warehouse,
      title: 'Storage Solutions',
      description: 'Secure, climate-controlled warehousing with real-time inventory monitoring.',
      image: warehouseImg
    },
    {
      icon: Truck,
      title: 'Distribution',
      description: 'Nationwide distribution network with optimized route planning.',
      image: distributionImg
    },
    {
      icon: Package,
      title: 'Fulfillment',
      description: 'End-to-end order fulfillment from receiving to last-mile delivery.',
      image: aiInventoryImg
    }
  ]

  const displayServices = services.length > 0 ? services : defaultServices

  const stats = [
    { value: '50,000+', label: 'Sq Ft Capacity' },
    { value: '99.9%', label: 'Accuracy Rate' },
    { value: '24/7', label: 'Operations' },
    { value: 'Same Day', label: 'Dispatch' }
  ]

  const handleTrack = (e) => {
    e.preventDefault()
    if (trackingId.trim()) {
      window.location.href = `/tracking?id=${trackingId}`
    }
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}
      />
    ))
  }

  return (
    <div className="bg-slate-950 min-h-screen">
      {/* Hero Section - Compact */}
      <section className="relative flex items-center pt-8 pb-12">
        {/* Background */}
        <div className="absolute inset-0 overflow-hidden">
          <img 
            src={warehouseImg}
            alt="Warehouse"
            className="w-full h-full object-cover opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/95 to-slate-950/70" />
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            {/* Left Content */}
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm">
                <CheckCircle size={14} />
                Trusted Logistics Partner
              </div>
              
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight text-white">
                {companyInfo?.company_name || 'Your Trusted'}{' '}
                <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
                  Warehousing
                </span>
                {' '}Partner
              </h1>
              
              <p className="text-base md:text-lg text-slate-400 max-w-lg">
                Professional storage, distribution, and fulfillment services tailored to your business needs.
              </p>

              {/* Quick Tracking */}
              <div className="bg-slate-900/60 backdrop-blur border border-white/10 rounded-xl p-4">
                <p className="text-sm text-slate-400 mb-2">Track Your Shipment</p>
                <form onSubmit={handleTrack} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter tracking number"
                    value={trackingId}
                    onChange={(e) => setTrackingId(e.target.value)}
                    className="flex-1 px-3 py-2.5 bg-slate-950 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium rounded-lg hover:shadow-lg hover:shadow-cyan-500/25 transition-all flex items-center gap-2 text-sm"
                  >
                    <Search size={16} />
                    Track
                  </button>
                </form>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/contact"
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-full hover:shadow-lg hover:shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  Request Quote
                  <ArrowRight size={18} />
                </Link>
                <Link
                  to="/services"
                  className="px-6 py-3 border border-white/20 text-white font-semibold rounded-full hover:bg-white/5 transition-all text-center text-sm"
                >
                  Our Services
                </Link>
              </div>
            </div>

            {/* Right Content - Stats & Login */}
            <div className="hidden lg:block space-y-3">
              {/* Login Card */}
              <div className="bg-slate-900/60 backdrop-blur border border-white/10 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full bg-cyan-500/20 flex items-center justify-center">
                    <User className="text-cyan-400" size={18} />
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">Already a client?</p>
                    <p className="text-slate-400 text-xs">Access your account</p>
                  </div>
                </div>
                <Link
                  to="/login"
                  className="block w-full py-2.5 bg-white/5 border border-white/10 text-white text-center rounded-lg hover:bg-white/10 transition-all font-medium text-sm"
                >
                  Client Login
                </Link>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2">
                {stats.map((stat, index) => (
                  <div key={index} className="bg-slate-900/60 backdrop-blur border border-white/10 rounded-xl p-4 text-center">
                    <div className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent mb-0.5">
                      {stat.value}
                    </div>
                    <div className="text-slate-400 text-xs">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-12 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Our Services</h2>
            <p className="text-slate-400">
              Comprehensive logistics solutions to streamline your supply chain
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {displayServices.map((service, index) => (
              <div
                key={index}
                className="group bg-slate-900 rounded-xl overflow-hidden border border-white/10 hover:border-cyan-500/30 transition-all duration-500"
              >
                <div className="h-36 overflow-hidden">
                  <img
                    src={service.imageUrl || service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center mb-3">
                    {service.icon ? (
                      <service.icon className="text-cyan-400" size={20} />
                    ) : (
                      <Package className="text-cyan-400" size={20} />
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{service.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-3">
                    {service.shortDescription || service.description}
                  </p>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors text-sm"
                  >
                    Learn more
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section - Always show with fallback */}
      <section className="py-12 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">What Our Clients Say</h2>
            <p className="text-slate-400">
              Trusted by businesses across the nation
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {testimonials.slice(0, 3).map((testimonial) => (
              <div
                key={testimonial.id}
                className="bg-slate-900 rounded-xl p-5 border border-white/10 relative"
              >
                <Quote className="absolute top-3 right-3 text-cyan-500/20" size={24} />
                <div className="flex items-center gap-1 mb-3">
                  {renderStars(testimonial.rating)}
                </div>
                <p className="text-slate-300 mb-4 text-sm leading-relaxed">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                    {testimonial.clientName?.[0] || 'C'}
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">{testimonial.clientName}</p>
                    <p className="text-slate-500 text-xs">
                      {testimonial.clientTitle}
                      {testimonial.clientCompany && `, ${testimonial.clientCompany}`}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-600/10 to-blue-600/10" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Ready to Optimize Your{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
              Logistics?
            </span>
          </h2>
          <p className="text-slate-400 mb-6">
            Get in touch today for a customized quote tailored to your business needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/contact"
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-full hover:shadow-2xl hover:shadow-cyan-500/25 transition-all text-sm"
            >
              Get Free Quote
            </Link>
            <a
              href={`tel:${companyInfo?.contact_phone || '+1234567890'}`}
              className="px-6 py-3 border border-white/20 text-white font-bold rounded-full hover:bg-white/5 transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Phone size={18} />
              Call Us
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}