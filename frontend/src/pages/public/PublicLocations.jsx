import { useState, useEffect } from 'react'
import { MapPin, Phone, Mail, Warehouse, Navigation, ArrowRight } from 'lucide-react'
import { publicAPI } from '../../api/axios'

const demoLocations = [
  {
    id: 1,
    name: 'Main Distribution Center',
    address: '1234 Industrial Blvd, Los Angeles, CA 90001',
    phone: '+1 (323) 555-0100',
    email: 'la@warehouse.com',
    type: 'Distribution Center',
    size: '150,000 sq ft',
    services: ['Storage', 'Fulfillment', 'Cross-docking']
  },
  {
    id: 2,
    name: 'East Coast Hub',
    address: '5678 Commerce St, Newark, NJ 07102',
    phone: '+1 (973) 555-0200',
    email: 'nj@warehouse.com',
    type: 'Regional Hub',
    size: '200,000 sq ft',
    services: ['Cold Storage', 'Distribution', 'Transloading']
  }
]

export const PublicLocations = () => {
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLocations()
  }, [])

  const fetchLocations = async () => {
    try {
      const response = await publicAPI.getLocations?.()
      if (response?.data?.length > 0) {
        setLocations(response.data)
      } else {
        setLocations(demoLocations)
      }
    } catch (error) {
      setLocations(demoLocations)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      {/* Hero */}
      <section className="relative py-24 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Our{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
              Locations
            </span>
          </h1>
          <p className="text-xl text-slate-400">
            Strategically located facilities nationwide
          </p>
        </div>
      </section>

      {/* Map Placeholder */}
      <section className="py-12 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative h-96 bg-slate-900 rounded-3xl border border-white/10 flex items-center justify-center">
            <div className="text-center">
              <Navigation className="w-16 h-16 text-cyan-500 mx-auto mb-4" />
              <p className="text-white text-lg font-semibold">Interactive Map</p>
              <p className="text-slate-400">{locations.length} Locations</p>
            </div>
          </div>
        </div>
      </section>

      {/* Locations */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              {locations.map((location) => (
                <div key={location.id} className="bg-slate-900 rounded-3xl p-8 border border-white/10">
                  <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 flex items-center justify-center mb-6">
                    <Warehouse className="text-cyan-400" size={28} />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">{location.name}</h2>
                  <p className="text-cyan-400 text-sm mb-4">{location.type} • {location.size}</p>
                  
                  <div className="space-y-3 text-slate-400 mb-6">
                    <div className="flex items-start gap-3">
                      <MapPin size={18} className="mt-1 flex-shrink-0" />
                      <span>{location.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone size={18} />
                      <a href={`tel:${location.phone}`} className="hover:text-cyan-400">{location.phone}</a>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail size={18} />
                      <a href={`mailto:${location.email}`} className="hover:text-cyan-400">{location.email}</a>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {location.services.map((service, i) => (
                      <span key={i} className="px-3 py-1 bg-white/5 text-slate-300 text-sm rounded-full">
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}