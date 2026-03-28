import { useOutletContext } from 'react-router-dom'
import { Warehouse, Truck, Package, CheckCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

// Import your assets - CORRECTED
import storageImg from '../../assets/Typical_features_of_a_Warehouse_Management_System.png'
import distributionImg from '../../assets/distributionsoftware.png'
import fulfillmentImg from '../../assets/propago-production-fulfillment.png'

export const ServicesPage = () => {
  const { companyInfo } = useOutletContext()

  const services = [
    {
      icon: Warehouse,
      title: 'Warehousing & Storage',
      description: 'State-of-the-art facilities with climate control, security systems, and 24/7 monitoring.',
      features: ['Climate Controlled', '24/7 Security', 'Real-time Inventory', 'Flexible Space'],
      image: storageImg
    },
    {
      icon: Truck,
      title: 'Distribution & Transport',
      description: 'Nationwide distribution network with optimized routing and reliable delivery.',
      features: ['Nationwide Coverage', 'Route Optimization', 'Same-day Dispatch', 'GPS Tracking'],
      image: distributionImg
    },
    {
      icon: Package,
      title: 'Order Fulfillment',
      description: 'End-to-end fulfillment services from receiving to last-mile delivery.',
      features: ['Pick & Pack', 'Kitting Services', 'Returns Management', 'Quality Control'],
      image: fulfillmentImg
    }
  ]

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      {/* Hero */}
      <section className="relative py-24 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Our{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
                Services
              </span>
            </h1>
            <p className="text-xl text-slate-400">
              Comprehensive logistics solutions tailored to your business requirements
            </p>
          </div>
        </div>
      </section>

      {/* Services List */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
          {services.map((service, index) => (
            <div
              key={index}
              className={`grid lg:grid-cols-2 gap-12 items-center ${
                index % 2 === 1 ? 'lg:flex-row-reverse' : ''
              }`}
            >
              <div className={index % 2 === 1 ? 'lg:order-2' : ''}>
                <img
                  src={service.image}
                  alt={service.title}
                  className="rounded-3xl border border-white/10 shadow-2xl shadow-cyan-500/10 w-full"
                />
              </div>
              <div className={index % 2 === 1 ? 'lg:order-1' : ''}>
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 flex items-center justify-center mb-6">
                  <service.icon className="text-cyan-400" size={32} />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{service.title}</h2>
                <p className="text-xl text-slate-400 mb-8">{service.description}</p>
                
                <div className="grid grid-cols-2 gap-4 mb-8">
                  {service.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <CheckCircle className="text-cyan-400" size={18} />
                      <span className="text-slate-300">{feature}</span>
                    </div>
                  ))}
                </div>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-full hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
                >
                  Request Quote
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Need a Custom Solution?</h2>
          <p className="text-slate-400 mb-8">
            We design tailored logistics solutions for businesses of all sizes
          </p>
          <Link
            to="/contact"
            className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-full hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  )
}