import { useAuth } from './context/AuthContext'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { DashboardLayout } from './layouts/DashboardLayout'
import { PublicLayout } from './layouts/PublicLayout'
import { Login } from './pages/Login'
import { Loader } from './components/Loader'

// Public Pages
import { PublicHome } from './pages/public/PublicHome'
import { PublicAbout } from './pages/public/PublicAbout'
import { PublicBlog } from './pages/public/PublicBlog'
import { PublicBlogPost } from './pages/public/PublicBlogPost'
import { PublicJobs } from './pages/public/PublicJobs'
import { PublicJobDetail } from './pages/public/PublicJobDetail'
import { PublicContact } from './pages/public/PublicContact'
import { TrackingPage } from './pages/public/TrackingPage'
import { ServicesPage } from './pages/public/ServicesPage'
import { PublicLocations } from './pages/public/PublicLocations'

// Platform Pages (New)
import Landing from './pages/platform/Landing'
import Pricing from './pages/platform/Pricing'
import Signup from './pages/platform/Signup'

function App() {
  const { loading, user } = useAuth()

  if (loading) {
    return <Loader fullScreen />
  }

  return (
    <Routes>
      {/* Platform Routes (Main Marketing Site) */}
      <Route path="/platform" element={<Landing />} />
      <Route path="/platform/pricing" element={<Pricing />} />
      <Route path="/platform/signup" element={<Signup />} />

      {/* Public Routes (Tenant Public Site) */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<PublicHome />} />
        <Route path="/about" element={<PublicAbout />} />
        <Route path="/blog" element={<PublicBlog />} />
        <Route path="/blog/:slug" element={<PublicBlogPost />} />
        <Route path="/jobs" element={<PublicJobs />} />
        <Route path="/careers/:slug" element={<PublicJobDetail />} />
        <Route path="/contact" element={<PublicContact />} />
        <Route path="/tracking" element={<TrackingPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/careers" element={<PublicJobs />} />
        <Route path="/locations" element={<PublicLocations />} />
      </Route>

      {/* Login Route */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />

      {/* Dashboard Routes - All dashboard routes are handled inside DashboardLayout */}
      <Route path="/dashboard/*" element={
        user ? <DashboardLayout /> : <Navigate to="/login" replace />
      } />
      
      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App