import React from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart3, 
  Users, 
  Mail, 
  FileText, 
  Upload, 
  TrendingUp, 
  Shield, 
  Zap,
  CheckCircle,
  ArrowRight,
  Warehouse
} from 'lucide-react';

const Landing = () => {
  const features = [
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'AI-Powered Forecasting',
      description: 'Triple-ensemble ML models (ARIMA + XGBoost + Prophet) predict demand with 92% accuracy.'
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Multi-User Access',
      description: 'Role-based access control for Admin, Manager, Staff, and specialized roles.'
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: 'Smart Alerts',
      description: 'Automated email notifications for low stock, stockouts, and forecasted demand.'
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: 'Advanced Reporting',
      description: 'Downloadable PDF and Excel reports with embedded charts and insights.'
    },
    {
      icon: <Upload className="w-6 h-6" />,
      title: 'Batch Processing',
      description: 'Import thousands of inventory items via CSV. Reduce data entry time by 75%.'
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Enterprise Security',
      description: 'Bank-grade encryption, audit logs, and compliance-ready data handling.'
    }
  ];

  const stats = [
    { value: '92%', label: 'Forecast Accuracy' },
    { value: '75%', label: 'Time Saved' },
    { value: '10k+', label: 'Items Managed' },
    { value: '24/7', label: 'Support' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Navigation */}
      <nav className="border-b border-slate-700/50 backdrop-blur-md bg-slate-900/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-teal-400 to-cyan-500 p-2 rounded-lg">
                <Warehouse className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                WMS ForeCast
              </span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-slate-300 hover:text-teal-400 transition-colors">Features</a>
              <a href="#pricing" className="text-slate-300 hover:text-teal-400 transition-colors">Pricing</a>
              <Link to="/platform/pricing" className="text-slate-300 hover:text-teal-400 transition-colors">Plans</Link>
            </div>

            <div className="flex items-center space-x-4">
              <Link 
                to="/login" 
                className="text-slate-300 hover:text-white transition-colors hidden sm:block"
              >
                Sign In
              </Link>
              <Link 
                to="/platform/signup"
                className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white px-6 py-2 rounded-lg font-medium transition-all transform hover:scale-105 shadow-lg shadow-teal-500/25"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%239C92AC%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center space-x-2 bg-teal-500/10 border border-teal-500/20 rounded-full px-4 py-1.5 mb-8">
              <Zap className="w-4 h-4 text-teal-400" />
              <span className="text-teal-400 text-sm font-medium">Now with Triple-Ensemble AI Forecasting</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight">
              Intelligent Warehouse
              <span className="block bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Management & Forecasting
              </span>
            </h1>
            
            <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
              Predict demand, optimize inventory, and automate your warehouse operations 
              with our AI-powered SaaS platform designed for modern SMEs.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to="/platform/signup"
                className="w-full sm:w-auto bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 shadow-xl shadow-teal-500/25 flex items-center justify-center space-x-2"
              >
                <span>Start Free Trial</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                to="/platform/pricing"
                className="w-full sm:w-auto bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center"
              >
                View Pricing
              </Link>
            </div>

            <div className="mt-12 flex items-center justify-center space-x-8 text-slate-500">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-teal-400" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-teal-400" />
                <span>14-day free trial</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-y border-slate-800 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-slate-400 text-sm uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              A complete warehouse management solution with cutting-edge forecasting capabilities.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group p-8 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-teal-500/50 transition-all duration-300 hover:transform hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-500/10"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500/20 to-cyan-500/20 flex items-center justify-center text-teal-400 mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-teal-600/20 to-cyan-600/20"></div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Optimize Your Inventory?</h2>
          <p className="text-slate-400 text-lg mb-8">
            Join hundreds of SMEs already using WMS ForeCast to reduce costs and prevent stockouts.
          </p>
          <Link 
            to="/platform/signup"
            className="inline-flex items-center space-x-2 bg-white text-slate-900 px-8 py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 hover:shadow-xl"
          >
            <span>Get Started Now</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="bg-gradient-to-br from-teal-400 to-cyan-500 p-2 rounded-lg">
                <Warehouse className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">WMS ForeCast</span>
            </div>
            <div className="text-slate-500 text-sm">
              © 2026 WMS ForeCast. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;