import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Package, Truck, CheckCircle, Clock, MapPin, AlertCircle } from 'lucide-react'
import { publicAPI } from '../../api/axios'

export const TrackingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [trackingId, setTrackingId] = useState(searchParams.get('id') || '')
  const [shipment, setShipment] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleTrack = async (e) => {
    e.preventDefault()
    if (!trackingId.trim()) return
    
    setLoading(true)
    setError(null)
    
    try {
      // This would be your actual API endpoint
      const response = await publicAPI.trackShipment(trackingId)
      setShipment(response.data)
      setSearchParams({ id: trackingId })
    } catch (err) {
      setError('Shipment not found. Please check your tracking number.')
      setShipment(null)
    } finally {
      setLoading(false)
    }
  }

  // Demo shipment data for preview
  const demoShipment = {
    id: 'TRK123456',
    status: 'in_transit',
    origin: 'Los Angeles, CA',
    destination: 'New York, NY',
    estimatedDelivery: '2024-01-20',
    currentLocation: 'Chicago, IL',
    events: [
      { date: '2024-01-18 14:30', status: 'In Transit', location: 'Chicago, IL', description: 'Arrived at distribution center' },
      { date: '2024-01-17 09:15', status: 'In Transit', location: 'Denver, CO', description: 'Departed facility' },
      { date: '2024-01-16 16:45', status: 'Picked Up', location: 'Los Angeles, CA', description: 'Shipment picked up' }
    ]
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="text-emerald-400" size={24} />
      case 'in_transit': return <Truck className="text-cyan-400" size={24} />
      case 'pending': return <Clock className="text-amber-400" size={24} />
      default: return <Package className="text-slate-400" size={24} />
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      {/* Hero */}
      <section className="relative py-24 border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Track Your{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
              Shipment
            </span>
          </h1>
          <p className="text-xl text-slate-400 mb-8">
            Enter your tracking number to get real-time updates on your delivery
          </p>

          <form onSubmit={handleTrack} className="max-w-xl mx-auto">
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Enter tracking number (e.g., TRK123456)"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                className="flex-1 px-6 py-4 bg-slate-900 border border-white/10 rounded-full text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 text-lg"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-full hover:shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                ) : (
                  <Search size={20} />
                )}
                Track
              </button>
            </div>
          </form>

          {/* Demo hint */}
          <p className="mt-4 text-sm text-slate-500">
            Try demo tracking number: <button onClick={() => setTrackingId('TRK123456')} className="text-cyan-400 hover:underline">TRK123456</button>
          </p>
        </div>
      </section>

      {/* Results */}
      <section className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 flex items-center gap-4">
            <AlertCircle className="text-red-400" size={24} />
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {(shipment || trackingId === 'TRK123456') && (
          <div className="bg-slate-900 rounded-3xl border border-white/10 overflow-hidden">
            {/* Header */}
            <div className="p-8 border-b border-white/10">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-slate-400 text-sm mb-1">Tracking Number</p>
                  <p className="text-2xl font-bold text-white">{(shipment || demoShipment).id}</p>
                </div>
                <div className="flex items-center gap-3 px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full">
                  {getStatusIcon((shipment || demoShipment).status)}
                  <span className="text-cyan-400 font-medium capitalize">
                    {(shipment || demoShipment).status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mt-8">
                <div>
                  <p className="text-slate-400 text-sm mb-1">From</p>
                  <div className="flex items-center gap-2 text-white">
                    <MapPin size={16} className="text-cyan-400" />
                    {(shipment || demoShipment).origin}
                  </div>
                </div>
                <div>
                  <p className="text-slate-400 text-sm mb-1">To</p>
                  <div className="flex items-center gap-2 text-white">
                    <MapPin size={16} className="text-cyan-400" />
                    {(shipment || demoShipment).destination}
                  </div>
                </div>
                <div>
                  <p className="text-slate-400 text-sm mb-1">Estimated Delivery</p>
                  <div className="flex items-center gap-2 text-white">
                    <Clock size={16} className="text-cyan-400" />
                    {(shipment || demoShipment).estimatedDelivery}
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="p-8">
              <h3 className="text-lg font-bold text-white mb-6">Shipment History</h3>
              <div className="space-y-6">
                {((shipment || demoShipment).events || []).map((event, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-cyan-500" />
                      {index !== (shipment || demoShipment).events.length - 1 && (
                        <div className="w-0.5 h-full bg-white/10 mt-2" />
                      )}
                    </div>
                    <div className="pb-6">
                      <p className="text-white font-medium">{event.status}</p>
                      <p className="text-slate-400 text-sm">{event.description}</p>
                      <p className="text-slate-500 text-xs mt-1">{event.date} • {event.location}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}