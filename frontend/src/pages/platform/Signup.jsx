import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Warehouse, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  ArrowRight,
  ArrowLeft,
  Building2,
  User,
  Mail,
  Lock,
  Globe,
  AlertCircle
} from 'lucide-react';
import { platformAPI } from '../../api/axios';

const Signup = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPlan = searchParams.get('plan') || 'basic';

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checkingSubdomain, setCheckingSubdomain] = useState(false);
  const [subdomainAvailable, setSubdomainAvailable] = useState(null);

  const [formData, setFormData] = useState({
    subdomain: '',
    companyName: '',
    ownerName: '',
    ownerEmail: '',
    password: '',
    confirmPassword: '',
    plan: preselectedPlan
  });

  // Debounced subdomain check
  useEffect(() => {
    if (formData.subdomain.length >= 3) {
      const timer = setTimeout(() => checkSubdomain(formData.subdomain), 500);
      return () => clearTimeout(timer);
    } else {
      setSubdomainAvailable(null);
    }
  }, [formData.subdomain]);

  const checkSubdomain = async (subdomain) => {
    if (subdomain.length < 3) return;
    
    setCheckingSubdomain(true);
    try {
      const response = await platformAPI.checkSubdomain(subdomain);
      setSubdomainAvailable(response.data.available);
    } catch (err) {
      console.error('Error checking subdomain:', err);
      setSubdomainAvailable(false);
    } finally {
      setCheckingSubdomain(false);
    }
  };

  const validateStep1 = () => {
    if (formData.subdomain.length < 3) return false;
    if (!/^[a-z0-9-]+$/.test(formData.subdomain)) return false;
    if (subdomainAvailable !== true) return false;
    if (!formData.companyName.trim()) return false;
    return true;
  };

  const validateStep2 = () => {
    if (!formData.ownerName.trim()) return false;
    if (!formData.ownerEmail.trim()) return false;
    if (!/\S+@\S+\.\S+/.test(formData.ownerEmail)) return false;
    if (formData.password.length < 8) return false;
    if (formData.password !== formData.confirmPassword) return false;
    return true;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) {
      setError('Please fill in all fields correctly');
      return;
    }
    if (step === 2 && !validateStep2()) {
      setError('Please fill in all fields correctly. Password must be at least 8 characters.');
      return;
    }
    setError('');
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await platformAPI.createTenant({
        subdomain: formData.subdomain,
        companyName: formData.companyName,
        ownerName: formData.ownerName,
        ownerEmail: formData.ownerEmail,
        password: formData.password,
        plan: formData.plan
      });

      if (response.data.success) {
        const tenantData = response.data.data.tenant;
        
        // Store tenant info for reference
        localStorage.setItem('signupSuccess', JSON.stringify({
          message: 'Your account has been created successfully!',
          tenantDomain: tenantData.tenantDomain,
          subdomain: tenantData.subdomain,
          companyName: tenantData.companyName,
          email: formData.ownerEmail
        }));

        localStorage.setItem('tenantSubdomain', tenantData.subdomain);

        // 🆕 REDIRECT TO TENANT SUBDOMAIN URL
        // Instead of navigate(), use window.location to go to the tenant URL
        const loginUrl = tenantData.loginUrl;
        console.log('Redirecting to tenant URL:', loginUrl);
        
        // Small delay to ensure localStorage is set before redirect
        setTimeout(() => {
          window.location.href = loginUrl;
        }, 100);
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError(err.response?.data?.message || 'An error occurred during signup. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const plans = [
    { id: 'free', name: 'Free', price: '$0', color: 'from-slate-400 to-slate-500' },
    { id: 'basic', name: 'Basic', price: '$29/mo', color: 'from-teal-400 to-cyan-500', popular: true },
    { id: 'professional', name: 'Professional', price: '$79/mo', color: 'from-violet-400 to-purple-500' },
    { id: 'enterprise', name: 'Enterprise', price: 'Custom', color: 'from-amber-400 to-orange-500' }
  ];

  const isStep1Valid = validateStep1();
  const isStep2Valid = validateStep2();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col">
      {/* Header */}
      <nav className="border-b border-slate-700/50 backdrop-blur-md bg-slate-900/50">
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
            
            <div className="text-sm text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="text-teal-400 hover:text-teal-300 font-medium">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl w-full">
          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            {[1, 2, 3].map((s) => (
              <React.Fragment key={s}>
                <div className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-all ${
                  step >= s 
                    ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white' 
                    : 'bg-slate-700 text-slate-400'
                }`}>
                  {step > s ? <CheckCircle className="w-5 h-5" /> : s}
                </div>
                {s < 3 && (
                  <div className={`w-20 h-1 mx-2 transition-all ${
                    step > s ? 'bg-gradient-to-r from-teal-500 to-cyan-500' : 'bg-slate-700'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700 p-8 shadow-2xl">
            {/* Error Message */}
            {error && (
              <div className="mb-6 bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Step 1: Company Info */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">Create Your Workspace</h2>
                  <p className="text-slate-400">Choose your unique subdomain and company name</p>
                </div>

                <div className="space-y-4">
                  {/* Subdomain Input */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Workspace URL
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        name="subdomain"
                        value={formData.subdomain}
                        onChange={handleChange}
                        placeholder="your-company"
                        className={`block w-full pl-10 pr-32 py-3 bg-slate-900/50 border rounded-lg focus:ring-2 focus:outline-none transition-all ${
                          subdomainAvailable === true ? 'border-green-500 focus:ring-green-500/20' :
                          subdomainAvailable === false ? 'border-red-500 focus:ring-red-500/20' :
                          'border-slate-600 focus:border-teal-500 focus:ring-teal-500/20'
                        } text-white placeholder-slate-500`}
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <span className="text-slate-500 text-sm">
                          .localhost
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center space-x-2 h-5">
                      {checkingSubdomain && (
                        <Loader2 className="w-4 h-4 text-teal-400 animate-spin" />
                      )}
                      {!checkingSubdomain && subdomainAvailable === true && (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          <span className="text-green-400 text-sm">Available!</span>
                        </>
                      )}
                      {!checkingSubdomain && subdomainAvailable === false && (
                        <>
                          <XCircle className="w-4 h-4 text-red-400" />
                          <span className="text-red-400 text-sm">Already taken</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Company Name */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Company Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Building2 className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Acme Inc."
                        className="block w-full pl-10 pr-3 py-3 bg-slate-900/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-white placeholder-slate-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleNext}
                  disabled={!isStep1Valid}
                  className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Step 2: Account Info */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">Create Your Account</h2>
                  <p className="text-slate-400">You'll be the admin of your workspace</p>
                </div>

                <div className="space-y-4">
                  {/* Full Name */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        name="ownerName"
                        value={formData.ownerName}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="block w-full pl-10 pr-3 py-3 bg-slate-900/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-white placeholder-slate-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="email"
                        name="ownerEmail"
                        value={formData.ownerEmail}
                        onChange={handleChange}
                        placeholder="john@company.com"
                        className="block w-full pl-10 pr-3 py-3 bg-slate-900/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-white placeholder-slate-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="block w-full pl-10 pr-3 py-3 bg-slate-900/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-white placeholder-slate-500 outline-none transition-all"
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">Must be at least 8 characters</p>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="block w-full pl-10 pr-3 py-3 bg-slate-900/50 border border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-white placeholder-slate-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex space-x-4">
                  <button
                    onClick={handleBack}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back</span>
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={!isStep2Valid}
                    className="flex-1 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Plan Selection */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">Choose Your Plan</h2>
                  <p className="text-slate-400">Start free or upgrade for more features</p>
                </div>

                <div className="grid gap-4">
                  {plans.map((plan) => (
                    <div
                      key={plan.id}
                      onClick={() => setFormData(prev => ({ ...prev, plan: plan.id }))}
                      className={`relative p-6 rounded-xl border-2 cursor-pointer transition-all ${
                        formData.plan === plan.id
                          ? 'border-teal-500 bg-teal-500/10'
                          : 'border-slate-700 hover:border-slate-600 bg-slate-900/30'
                      }`}
                    >
                      {plan.popular && (
                        <div className="absolute -top-3 right-4 bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                          Popular
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center text-white font-bold`}>
                            {plan.name[0]}
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">{plan.name}</h3>
                            <p className="text-slate-400 text-sm">
                              {plan.id === 'free' ? '100 items, 1 user' :
                               plan.id === 'basic' ? '1,000 items, 5 users' :
                               plan.id === 'professional' ? '10,000 items, unlimited' :
                               'Unlimited everything'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">{plan.price}</div>
                          {plan.id !== 'enterprise' && <div className="text-slate-500 text-sm">per month</div>}
                        </div>
                      </div>

                      {formData.plan === plan.id && (
                        <div className="absolute top-6 right-6">
                          <CheckCircle className="w-6 h-6 text-teal-400" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex space-x-4">
                  <button
                    onClick={handleBack}
                    disabled={loading}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back</span>
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Workspace</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>

                <p className="text-center text-slate-500 text-sm">
                  By creating an account, you agree to our{' '}
                  <a href="#" className="text-teal-400 hover:text-teal-300">Terms of Service</a>
                  {' '}and{' '}
                  <a href="#" className="text-teal-400 hover:text-teal-300">Privacy Policy</a>
                </p>
              </div>
            )}
          </div>

          {/* Help Text */}
          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm">
              Need help?{' '}
              <a href="mailto:support@wmsforecast.com" className="text-teal-400 hover:text-teal-300">
                Contact Support
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;