import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Check, 
  X, 
  Zap, 
  Building2, 
  Crown, 
  Rocket,
  ArrowRight,
  Loader2,
  Warehouse
} from 'lucide-react';
import { platformAPI } from '../../api/axios';

const Pricing = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');

  // Default plans data (fallback)
  const defaultPlans = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      period: 'month',
      features: ['Up to 100 inventory items', 'Basic forecasting', '1 user', 'Email support'],
      notIncluded: ['Advanced ML models', 'API access', 'Priority support'],
      popular: false,
      limits: { inventory: 100, users: 1, forecasts: 10 }
    },
    {
      id: 'basic',
      name: 'Basic',
      price: 29,
      period: 'month',
      features: ['Up to 1,000 inventory items', 'Advanced forecasting (ARIMA)', '5 users', 'Priority email support', 'CSV import/export'],
      notIncluded: ['Triple-ensemble models', 'API access', 'Custom reports'],
      popular: true,
      limits: { inventory: 1000, users: 5, forecasts: 100 }
    },
    {
      id: 'professional',
      name: 'Professional',
      price: 79,
      period: 'month',
      features: ['Up to 10,000 inventory items', 'Triple-ensemble forecasting', 'Unlimited users', 'Priority support', 'API access', 'Custom reports'],
      notIncluded: ['Dedicated support', 'On-premise option'],
      popular: false,
      limits: { inventory: 10000, users: -1, forecasts: -1 }
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: null,
      period: 'month',
      features: ['Unlimited inventory items', 'Custom ML models', 'Unlimited users', 'Dedicated support', 'SLA guarantee', 'On-premise option'],
      notIncluded: [],
      popular: false,
      limits: { inventory: -1, users: -1, forecasts: -1 }
    }
  ];

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await platformAPI.getPricing();
      if (response.data.success && response.data.data) {
        // Merge API data with default structure to ensure all fields exist
        const mergedPlans = response.data.data.map((plan, index) => ({
          ...defaultPlans[index],
          ...plan,
          // Ensure these arrays exist
          features: plan.features || defaultPlans[index].features,
          notIncluded: plan.notIncluded || defaultPlans[index].notIncluded,
          popular: plan.popular !== undefined ? plan.popular : defaultPlans[index].popular
        }));
        setPlans(mergedPlans);
      } else {
        setPlans(defaultPlans);
      }
    } catch (err) {
      console.error('Error fetching plans:', err);
      setError('Failed to load pricing plans');
      setPlans(defaultPlans); // Use fallback data
    } finally {
      setLoading(false);
    }
  };

  const getPlanIcon = (planId) => {
    switch (planId) {
      case 'free': return <Zap className="w-6 h-6" />;
      case 'basic': return <Rocket className="w-6 h-6" />;
      case 'professional': return <Crown className="w-6 h-6" />;
      case 'enterprise': return <Building2 className="w-6 h-6" />;
      default: return <Zap className="w-6 h-6" />;
    }
  };

  const getPlanColor = (planId) => {
    switch (planId) {
      case 'free': return 'from-slate-400 to-slate-500';
      case 'basic': return 'from-teal-400 to-cyan-500';
      case 'professional': return 'from-violet-400 to-purple-500';
      case 'enterprise': return 'from-amber-400 to-orange-500';
      default: return 'from-teal-400 to-cyan-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Navigation */}
      <nav className="border-b border-slate-700/50 backdrop-blur-md bg-slate-900/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-teal-400 to-cyan-500 p-2 rounded-lg">
                <Warehouse className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                WMS ForeCast
              </span>
            </Link>
            
            <div className="flex items-center space-x-4">
              <Link 
                to="/login"
                className="text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link 
                to="/platform/signup"
                className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white px-6 py-2 rounded-lg font-medium transition-all"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-20 pb-12 text-center px-4">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-8">
          Choose the perfect plan for your business. Start free and scale as you grow.
        </p>
        
        {/* Billing Toggle */}
        <div className="inline-flex items-center bg-slate-800 rounded-full p-1 border border-slate-700">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              billingCycle === 'monthly' 
                ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center space-x-2 ${
              billingCycle === 'yearly' 
                ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Yearly</span>
            <span className="bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded-full">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {error && (
          <div className="text-center mb-8 text-red-400 bg-red-500/10 border border-red-500/50 rounded-lg p-4">
            {error}
          </div>
        )}
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              className={`relative rounded-2xl overflow-hidden transition-all duration-300 hover:transform hover:-translate-y-2 ${
                plan.popular 
                  ? 'ring-2 ring-teal-500 shadow-2xl shadow-teal-500/20' 
                  : 'border border-slate-700 hover:border-slate-600'
              } bg-slate-800/50 backdrop-blur-sm`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-center py-2 text-sm font-semibold">
                  Most Popular
                </div>
              )}
              
              <div className={`p-8 ${plan.popular ? 'pt-16' : ''}`}>
                {/* Plan Header */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getPlanColor(plan.id)} flex items-center justify-center text-white mb-6`}>
                  {getPlanIcon(plan.id)}
                </div>
                
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-slate-400 text-sm mb-6">
                  {plan.id === 'free' ? 'For small businesses getting started' :
                   plan.id === 'basic' ? 'For growing businesses' :
                   plan.id === 'professional' ? 'For scaling operations' :
                   'For large enterprises'}
                </p>
                
                {/* Price */}
                <div className="mb-8">
                  {plan.price !== null ? (
                    <div className="flex items-baseline">
                      <span className="text-4xl font-bold">${billingCycle === 'yearly' ? Math.round(plan.price * 0.8) : plan.price}</span>
                      <span className="text-slate-400 ml-2">/month</span>
                    </div>
                  ) : (
                    <div className="text-2xl font-bold">Contact Sales</div>
                  )}
                  {billingCycle === 'yearly' && plan.price > 0 && (
                    <p className="text-green-400 text-sm mt-1">
                      Save ${Math.round(plan.price * 0.2 * 12)}/year
                    </p>
                  )}
                </div>

                {/* CTA Button */}
                <Link
                  to={`/platform/signup?plan=${plan.id}`}
                  className={`block w-full py-3 px-4 rounded-xl font-semibold text-center transition-all mb-8 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white shadow-lg shadow-teal-500/25'
                      : 'bg-slate-700 hover:bg-slate-600 text-white'
                  }`}
                >
                  {plan.id === 'enterprise' ? 'Contact Sales' : 'Get Started'}
                  {plan.id !== 'enterprise' && <ArrowRight className="w-4 h-4 inline ml-2" />}
                </Link>

                {/* Features */}
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Features</p>
                  
                  {plan.features && plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start space-x-3">
                      <Check className="w-5 h-5 text-teal-400 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300 text-sm">{feature}</span>
                    </div>
                  ))}
                  
                  {plan.notIncluded && plan.notIncluded.length > 0 && (
                    <>
                      <div className="border-t border-slate-700 my-4"></div>
                      {plan.notIncluded.map((feature, idx) => (
                        <div key={idx} className="flex items-start space-x-3 opacity-50">
                          <X className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-500 text-sm line-through">{feature}</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-24 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {[
              {
                q: 'Can I change plans later?',
                a: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.'
              },
              {
                q: 'Is there a free trial?',
                a: 'Yes, all paid plans come with a 14-day free trial. No credit card required to start.'
              },
              {
                q: 'What happens when I exceed my plan limits?',
                a: 'We\'ll notify you when you\'re approaching limits. You can upgrade anytime or archive old data.'
              },
              {
                q: 'Do you offer refunds?',
                a: 'Yes, we offer a 30-day money-back guarantee if you\'re not satisfied.'
              }
            ].map((faq, idx) => (
              <div key={idx} className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <h3 className="font-semibold text-lg mb-2">{faq.q}</h3>
                <p className="text-slate-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-slate-500">
            Questions? Contact us at{' '}
            <a href="mailto:support@wmsforecast.com" className="text-teal-400 hover:text-teal-300">
              support@wmsforecast.com
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Pricing;