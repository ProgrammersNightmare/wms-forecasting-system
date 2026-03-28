import { useState, useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Target, Eye, Award, Users, Building2, TrendingUp, Globe } from 'lucide-react'
import warehouseImg from '../../assets/Typical_features_of_a_Warehouse_Management_System.png'
import certificateImg from '../../assets/687df5c9736758c77a8cfaf0_certificate-iv-in-supply-chain-operations-tli40324-6859f41ccaf68.png'

export const PublicAbout = () => {
  const { companyInfo } = useOutletContext()
  const [isVisible, setIsVisible] = useState({})

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible((prev) => ({
            ...prev,
            [entry.target.id]: entry.isIntersecting,
          }))
        })
      },
      { threshold: 0.1 }
    )

    document.querySelectorAll('[data-animate]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const values = [
    { 
      icon: Target, 
      title: 'Our Mission', 
      content: companyInfo?.about_mission || 'To provide reliable, efficient logistics solutions that help businesses grow and succeed.',
    },
    { 
      icon: Eye, 
      title: 'Our Vision', 
      content: companyInfo?.about_vision || 'To be the most trusted logistics partner for businesses across the region.',
    },
    { 
      icon: Award, 
      title: 'Our Values', 
      content: companyInfo?.about_values || 'Integrity, reliability, innovation, and customer satisfaction drive everything we do.',
    },
  ]

  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={warehouseImg}
            alt="Warehouse"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/90 to-slate-950" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white">
              About{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
                {companyInfo?.company_name || 'Our Company'}
              </span>
            </h1>
            <p className="text-xl text-slate-300 leading-relaxed">
              {companyInfo?.about_history || 'Leading the way in logistics and warehouse management for over 15 years.'}
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((item, index) => (
              <div
                key={index}
                id={`value-${index}`}
                data-animate
                className={`bg-slate-900 rounded-3xl p-10 border border-white/10 text-center ${
                  isVisible[`value-${index}`] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 flex items-center justify-center mx-auto mb-6">
                  <item.icon className="text-cyan-400" size={32} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">{item.title}</h3>
                <p className="text-slate-400 leading-relaxed">{item.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-24 bg-slate-900 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6 text-white">Certified & Trusted</h2>
              <p className="text-slate-400 text-lg mb-8">
                Our operations meet the highest industry standards. We're certified and compliant with all major logistics and safety regulations.
              </p>
              <div className="grid grid-cols-2 gap-6">
                {['ISO 9001', 'ISO 14001', 'OSHA', 'GDP'].map((cert, i) => (
                  <div key={i} className="bg-slate-800 rounded-xl p-4 text-center border border-white/10">
                    <div className="text-cyan-400 font-bold text-lg">{cert}</div>
                    <div className="text-slate-500 text-sm">Certified</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <img 
                src={certificateImg}
                alt="Certification"
                className="rounded-3xl border border-white/10"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Building2, value: '3', label: 'Warehouses' },
              { icon: Globe, value: '50K+', label: 'Sq Ft Space' },
              { icon: Users, value: '120+', label: 'Team Members' },
              { icon: TrendingUp, value: '99.8%', label: 'On-Time Delivery' },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <stat.icon className="w-8 h-8 text-cyan-400 mx-auto mb-4" />
                <div className="text-4xl font-bold text-white mb-2">{stat.value}</div>
                <div className="text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}