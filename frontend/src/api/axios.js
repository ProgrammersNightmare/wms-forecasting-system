import axios from 'axios'

// Detect tenant from current hostname and set baseURL
const getTenantBaseURL = () => {
  const hostname = window.location.hostname
  const protocol = window.location.protocol
  
  // Development: localhost
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:5000/api'
  }
  
  // Production: tenant.yourplatform.com
  // API is at the same domain: tenant.yourplatform.com/api
  return `${protocol}//${hostname}/api`
}

// Extract subdomain from hostname
const getSubdomain = () => {
  const hostname = window.location.hostname
  
  // Localhost development: tenant1.localhost → tenant1
  if (hostname.includes('localhost') && hostname !== 'localhost') {
    return hostname.split('.')[0]
  }
  
  // Production: tenant.yourplatform.com → tenant
  const parts = hostname.split('.')
  if (parts.length >= 3) {
    return parts[0]
  }
  
  return null // Plain localhost or platform domain
}

const api = axios.create({
  baseURL: getTenantBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to attach token and tenant context
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Add tenant context for backend logging
    const subdomain = getSubdomain()
    if (subdomain) {
      config.headers['X-Tenant-Subdomain'] = subdomain
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 - Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('tenant')
      window.location.href = '/login'
      return Promise.reject(error)
    }
    
    // Handle 403 - Forbidden (trial expired, etc.)
    if (error.response?.status === 403) {
      const message = error.response?.data?.message || 'Access denied'
      if (message.includes('Trial expired')) {
        window.location.href = '/billing/upgrade'
        return Promise.reject(error)
      }
    }
    
    // Handle 404 - Tenant not found
    if (error.response?.status === 404 && 
        error.response?.data?.message?.includes('Tenant not found')) {
      const platformDomain = import.meta.env.VITE_PLATFORM_DOMAIN || 'yourplatform.com'
      window.location.href = `https://${platformDomain}`
      return Promise.reject(error)
    }
    
    return Promise.reject(error)
  }
)

export default api
export { api, getSubdomain }

// ============================================
// PLATFORM APIs (No authentication required)
// ============================================
export const platformAPI = {
  getPricing: () => api.get('/platform/pricing'),
  checkSubdomain: (subdomain) => api.post('/platform/check-subdomain', { subdomain }),
  createTenant: (data) => api.post('/platform/tenants', data),
  getAllTenants: () => api.get('/platform/admin/tenants'),
  getPlatformStats: () => api.get('/platform/admin/stats'),
}

// ============================================
// AUTH APIs
// ============================================
export const authAPI = {
  login: (credentials) => {
    const subdomain = getSubdomain()
    
    const loginData = {
      ...credentials,
      subdomain
    }
    
    console.log('🔐 Login attempt:', { 
      email: credentials.email, 
      subdomain: subdomain || 'dev (fallback)'
    })
    
    return api.post('/auth/login', loginData)
  },
  
  switchTenant: (subdomain) => api.post('/auth/switch-tenant', { subdomain }),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  getMe: () => api.get('/auth/me'),
}

// ============================================
// DASHBOARD APIs
// ============================================
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRecentActivity: () => api.get('/dashboard/activity'),
  getAlerts: () => api.get('/dashboard/alerts'),
}

// ============================================
// INVENTORY APIs
// ============================================
export const inventoryAPI = {
  getAll: (params) => api.get('/inventory', { params }),
  getById: (id) => api.get(`/inventory/${id}`),
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  delete: (id) => api.delete(`/inventory/${id}`),
  getLowStock: () => api.get('/inventory/low-stock'),
  search: (query) => api.get(`/inventory/search?q=${encodeURIComponent(query)}`),
}

// ============================================
// TRANSACTION APIs
// ============================================
export const transactionAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  create: (data) => api.post('/transactions', data),
  getById: (id) => api.get(`/transactions/${id}`),
  getReceipt: (receiptNumber) => api.get(`/transactions/receipt/${receiptNumber}`),
  getByDateRange: (start, end) => api.get(`/transactions?start=${start}&end=${end}`),
  void: (id, reason) => api.post(`/transactions/${id}/void`, { reason }),
}

// ============================================
// USER APIs
// ============================================
export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  toggleActive: (id) => api.put(`/users/${id}/toggle-active`),
}

// ============================================
// FORECAST APIs
// ============================================
export const forecastAPI = {
  getProducts: () => api.get('/forecast/products'),
  getAllForecasts: (options = {}) => {
    const { params = {} } = options
    return api.get('/forecast/all', { params })
  },
  getProductForecast: (productId, options = {}) => {
    const { params = {} } = options
    return api.get(`/forecast/product/${productId}`, { params })
  },
  runForecast: (productId, options = {}) => {
    const { params = {} } = options
    return api.post(`/forecast/product/${productId}/run`, null, { params })
  },
}

// ============================================
// REPORT APIs
// ============================================
export const reportAPI = {
  getInventoryReport: (params) => api.get('/reports/inventory', { params }),
  getTransactionReport: (params) => api.get('/reports/transactions', { params }),
  getFinancialReport: (params) => api.get('/reports/financial', { params }),
  downloadPDF: (type, params) => api.get(`/reports/download/pdf/${type}`, { 
    params,
    responseType: 'blob' 
  }),
  downloadExcel: (type, params) => api.get(`/reports/download/excel/${type}`, { 
    params,
    responseType: 'blob' 
  }),
  uploadBatch: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/reports/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
}

// ============================================
// AUDIT APIs
// ============================================
export const auditAPI = {
  getLogs: (params) => api.get('/audit-logs', { params }),
  getLogById: (id) => api.get(`/audit-logs/${id}`),
  exportLogs: (params) => api.get('/audit-logs/export', { params, responseType: 'blob' }),
}

// ============================================
// PUBLIC APIs (No authentication required)
// ============================================
export const publicAPI = {
  getCompanyInfo: () => api.get('/public/company'),
  getTeamMembers: () => api.get('/public/company/team'),
  getBlogPosts: (params) => api.get('/public/blog', { params }),
  getBlogPost: (slug) => api.get(`/public/blog/${slug}`),
  getBlogCategories: () => api.get('/public/blog/categories/all'),
  getPostsByCategory: (categorySlug) => api.get(`/public/blog/category/${categorySlug}`),
  getJobOpenings: (params) => api.get('/public/jobs', { params }),
  getJobOpening: (slug) => api.get(`/public/jobs/${slug}`),
  getJobDepartments: () => api.get('/public/jobs/departments/all'),
  applyForJob: (slug, data) => api.post(`/public/jobs/${slug}/apply`, data),
  submitContactForm: (data) => api.post('/public/contact', data),
}

// ============================================
// COMPANY MANAGEMENT APIs (Admin/Manager)
// ============================================
export const companyAPI = {
  getCompanyInfo: () => api.get('/company'),
  updateCompanyInfo: (data) => api.put('/company', data),
  updateBranding: (data) => api.put('/company/branding', data),
  uploadLogo: (file) => {
    const formData = new FormData()
    formData.append('logo', file)
    return api.post('/company/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
}

// ============================================
// BLOG MANAGEMENT APIs (Admin/ContentCreator)
// ============================================
export const blogAPI = {
  getAllPostsAdmin: (params) => api.get('/blog/admin/all', { params }),
  getPostById: (id) => api.get(`/blog/${id}`),
  createPost: (data) => api.post('/blog', data),
  updatePost: (id, data) => api.put(`/blog/${id}`, data),
  deletePost: (id) => api.delete(`/blog/${id}`),
  publishPost: (id) => api.put(`/blog/${id}/publish`),
  unpublishPost: (id) => api.put(`/blog/${id}/unpublish`),
  getCategories: () => api.get('/public/blog/categories/all'),
  getCategoryById: (id) => api.get(`/blog/categories/${id}`),
  createCategory: (data) => api.post('/blog/categories', data),
  updateCategory: (id, data) => api.put(`/blog/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/blog/categories/${id}`),
}

// ============================================
// JOB MANAGEMENT APIs (Admin/HR)
// ============================================
export const jobAPI = {
  getAllJobsAdmin: (params) => api.get('/jobs/admin/all', { params }),
  getJobById: (id) => api.get(`/jobs/${id}`),
  createJob: (data) => api.post('/jobs', data),
  updateJob: (id, data) => api.put(`/jobs/${id}`, data),
  deleteJob: (id) => api.delete(`/jobs/${id}`),
  toggleJobStatus: (id) => api.put(`/jobs/${id}/toggle-status`),
  getApplicants: (jobId) => api.get(`/jobs/${jobId}/applicants`),
}

// ============================================
// CONTACT MESSAGE APIs (Admin only)
// ============================================
export const contactAPI = {
  getMessages: (params) => api.get('/contact/messages', { params }),
  getMessage: (id) => api.get(`/contact/messages/${id}`),
  markAsRead: (id) => api.put(`/contact/messages/${id}/read`),
  markAsReplied: (id) => api.put(`/contact/messages/${id}/replied`),
  replyToMessage: (id, data) => api.post(`/contact/messages/${id}/reply`, data),
  deleteMessage: (id) => api.delete(`/contact/messages/${id}`),
  getStats: () => api.get('/contact/messages/stats'),
}

export const contactMessageAPI = contactAPI

// ============================================
// CONVERSATION APIs (All authenticated users)
// ============================================
export const conversationAPI = {
  getRooms: () => api.get('/conversations/rooms'),
  getUsers: () => api.get('/conversations/users'),
  getConversations: (userId) => api.get(`/conversations/${userId}`),
  sendMessage: (data) => api.post('/conversations', data),
  markAsRead: (conversationId) => api.put(`/conversations/${conversationId}/read`),
  getUnreadCount: () => api.get('/conversations/unread-count'),
  deleteMessage: (id) => api.delete(`/conversations/${id}`),
}

// ============================================
// SETTINGS APIs (IT/Admin)
// ============================================
export const settingsAPI = {
  getSettings: () => api.get('/settings'),
  updateSettings: (data) => api.put('/settings', data),
  getTheme: () => api.get('/settings/theme'),
  updateTheme: (data) => api.put('/settings/theme', data),
  resetTheme: () => api.post('/settings/theme/reset'),
}

// ============================================
// LOCATION APIs (Admin/Manager)
// ============================================
export const locationAPI = {
  getAll: () => api.get('/locations'),
  getById: (id) => api.get(`/locations/${id}`),
  create: (data) => api.post('/locations', data),
  update: (id, data) => api.put(`/locations/${id}`, data),
  delete: (id) => api.delete(`/locations/${id}`),
  getPublic: () => api.get('/locations/public'),
}

// ============================================
// SERVICE APIs (Admin/ContentCreator)
// ============================================
export const serviceAPI = {
  getAll: () => api.get('/services'),
  getById: (id) => api.get(`/services/${id}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
  getPublic: () => api.get('/services/public'),
  getFeatured: () => api.get('/services/public/featured'),
  getBySlug: (slug) => api.get(`/services/public/slug/${slug}`),
}

// ============================================
// TESTIMONIAL APIs (Admin/ContentCreator)
// ============================================
export const testimonialAPI = {
  getAll: () => api.get('/testimonials'),
  getById: (id) => api.get(`/testimonials/${id}`),
  create: (data) => api.post('/testimonials', data),
  update: (id, data) => api.put(`/testimonials/${id}`, data),
  delete: (id) => api.delete(`/testimonials/${id}`),
  getPublic: () => api.get('/testimonials/public'),
  getFeatured: () => api.get('/testimonials/public/featured'),
}

// ============================================
// JOB APPLICATION APIs (Admin/HR)
// ============================================
export const jobApplicationAPI = {
  getAll: (params) => api.get('/jobs/applications/all', { params }),
  getById: (id) => api.get(`/jobs/applications/${id}`),
  getByJob: (jobId) => api.get(`/jobs/${jobId}/applications`),
  create: (data) => api.post('/jobs/applications', data),
  updateStatus: (id, status, notes) => api.put(`/jobs/applications/${id}/status`, { status, notes }),
  delete: (id) => api.delete(`/jobs/applications/${id}`),
  getStats: () => api.get('/jobs/applications/stats'),
}