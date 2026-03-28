import { useState, useEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { Sidebar } from '../components/Sidebar'
import { Navbar } from '../components/Navbar'
import { ProtectedRoute } from '../components/ProtectedRoute'

// Existing pages
import { Dashboard } from '../pages/Dashboard'
import { InventoryList } from '../pages/inventory/InventoryList'
import { AddInventory } from '../pages/inventory/AddInventory'
import { EditInventory } from '../pages/inventory/EditInventory'
import { Transactions } from '../pages/transactions/Transactions'
import { StockIn } from '../pages/transactions/StockIn'
import { StockOut } from '../pages/transactions/StockOut'
import { Users } from '../pages/users/Users'
import { CreateUser } from '../pages/users/CreateUser'
import { Reports } from '../pages/reports/Reports'
import { Forecast } from '../pages/forecast/Forecast'
import { AuditLogs } from '../pages/audit/AuditLogs'
import { Settings } from '../pages/settings/Settings'
import { BlogManagement } from '../pages/blog/BlogManagement'
import { CreateBlogPost } from '../pages/blog/CreateBlogPost'
import { EditBlogPost } from '../pages/blog/EditBlogPost'
import { JobManagement } from '../pages/jobs/JobManagement'
import { CreateJob } from '../pages/jobs/CreateJob'
import { EditJob } from '../pages/jobs/EditJob'
import { CompanyManagement } from '../pages/company/CompanyManagement'
import { ContactMessages } from '../pages/contact/ContactMessages'
import { Conversations } from '../pages/conversations/Conversations'

// New pages
import { LocationManagement } from '../pages/locations/LocationManagement'
import { CreateLocation } from '../pages/locations/CreateLocation'
import { EditLocation } from '../pages/locations/EditLocation'
import { JobApplications } from '../pages/jobs/JobApplications'
import { ServiceManagement } from '../pages/services/ServiceManagement'
import { CreateService } from '../pages/services/CreateService'
import { EditService } from '../pages/services/EditService'
import { TestimonialManagement } from '../pages/testimonials/TestimonialManagement'
import { CreateTestimonial } from '../pages/testimonials/CreateTestimonial'
import { EditTestimonial } from '../pages/testimonials/EditTestimonial'

const routeTitles = {
  '/dashboard': 'Dashboard',
  '/dashboard/inventory': 'Inventory Management',
  '/dashboard/inventory/add': 'Add Inventory',
  '/dashboard/inventory/edit': 'Edit Inventory',
  '/dashboard/transactions': 'Transactions',
  '/dashboard/transactions/stock-in': 'Stock In',
  '/dashboard/transactions/stock-out': 'Stock Out',
  '/dashboard/users': 'User Management',
  '/dashboard/users/create': 'Create User',
  '/dashboard/reports': 'Reports',
  '/dashboard/forecast': 'Demand Forecasting',
  '/dashboard/audit': 'Audit Logs',
  '/dashboard/settings': 'Settings',
  '/dashboard/blog': 'Blog Management',
  '/dashboard/blog/create': 'Create Blog Post',
  '/dashboard/blog/edit': 'Edit Blog Post',
  '/dashboard/jobs': 'Job Management',
  '/dashboard/jobs/create': 'Create Job Opening',
  '/dashboard/jobs/edit': 'Edit Job Opening',
  '/dashboard/jobs/applications': 'Job Applications',
  '/dashboard/company': 'Company Information',
  '/dashboard/contact-messages': 'Contact Messages',
  '/dashboard/conversations': 'Messages',
  '/dashboard/locations': 'Locations',
  '/dashboard/locations/create': 'Add Location',
  '/dashboard/locations/edit': 'Edit Location',
  '/dashboard/services': 'Services',
  '/dashboard/services/create': 'Add Service',
  '/dashboard/services/edit': 'Edit Service',
  '/dashboard/testimonials': 'Testimonials',
  '/dashboard/testimonials/create': 'Add Testimonial',
  '/dashboard/testimonials/edit': 'Edit Testimonial',
}

export const DashboardLayout = () => {
  const location = useLocation()
  const [pageTitle, setPageTitle] = useState('Dashboard')

  useEffect(() => {
    const path = location.pathname
    let title = routeTitles[path]
    
    if (!title) {
      if (path.startsWith('/dashboard/inventory/edit')) title = 'Edit Inventory'
      else if (path.startsWith('/dashboard/blog/edit')) title = 'Edit Blog Post'
      else if (path.startsWith('/dashboard/jobs/edit')) title = 'Edit Job Opening'
      else if (path.startsWith('/dashboard/locations/edit')) title = 'Edit Location'
      else if (path.startsWith('/dashboard/services/edit')) title = 'Edit Service'
      else if (path.startsWith('/dashboard/testimonials/edit')) title = 'Edit Testimonial'
      else if (path.startsWith('/dashboard/jobs/') && path.includes('/applications')) title = 'Job Applications'
      else title = 'Dashboard'
    }
    
    setPageTitle(title)
  }, [location])

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      <Sidebar />
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Navbar title={pageTitle} />
        
        <main className="flex-1 overflow-y-auto glass-scrollbar p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            
            {/* Inventory */}
            <Route path="/inventory" element={
              <ProtectedRoute requiredPermission="view_inventory">
                <InventoryList />
              </ProtectedRoute>
            } />
            <Route path="/inventory/add" element={
              <ProtectedRoute requiredPermission="add_inventory">
                <AddInventory />
              </ProtectedRoute>
            } />
            <Route path="/inventory/edit/:id" element={
              <ProtectedRoute requiredPermission="update_inventory">
                <EditInventory />
              </ProtectedRoute>
            } />
            
            {/* Transactions */}
            <Route path="/transactions" element={
              <ProtectedRoute requiredPermission="view_transaction">
                <Transactions />
              </ProtectedRoute>
            } />
            <Route path="/transactions/stock-in" element={
              <ProtectedRoute requiredPermission="create_transaction">
                <StockIn />
              </ProtectedRoute>
            } />
            <Route path="/transactions/stock-out" element={
              <ProtectedRoute requiredPermission="create_transaction">
                <StockOut />
              </ProtectedRoute>
            } />
            
            {/* Users */}
            <Route path="/users" element={
              <ProtectedRoute requiredRole="Admin">
                <Users />
              </ProtectedRoute>
            } />
            <Route path="/users/create" element={
              <ProtectedRoute requiredRole="Admin">
                <CreateUser />
              </ProtectedRoute>
            } />
            
            {/* Reports & Forecast */}
            <Route path="/reports" element={
              <ProtectedRoute requiredPermission="view_reports">
                <Reports />
              </ProtectedRoute>
            } />
            <Route path="/forecast" element={
              <ProtectedRoute requiredPermission="view_forecast">
                <Forecast />
              </ProtectedRoute>
            } />
            
            {/* Audit */}
            <Route path="/audit" element={
              <ProtectedRoute requiredRole="Admin">
                <AuditLogs />
              </ProtectedRoute>
            } />
            
            {/* Settings */}
            <Route path="/settings" element={<Settings />} />
            
            {/* Blog */}
            <Route path="/blog" element={
              <ProtectedRoute requiredPermission="manage_blog">
                <BlogManagement />
              </ProtectedRoute>
            } />
            <Route path="/blog/create" element={
              <ProtectedRoute requiredPermission="manage_blog">
                <CreateBlogPost />
              </ProtectedRoute>
            } />
            <Route path="/blog/edit/:id" element={
              <ProtectedRoute requiredPermission="manage_blog">
                <EditBlogPost />
              </ProtectedRoute>
            } />
            
            {/* Jobs */}
            <Route path="/jobs" element={
              <ProtectedRoute requiredPermission="manage_jobs">
                <JobManagement />
              </ProtectedRoute>
            } />
            <Route path="/jobs/create" element={
              <ProtectedRoute requiredPermission="manage_jobs">
                <CreateJob />
              </ProtectedRoute>
            } />
            <Route path="/jobs/edit/:id" element={
              <ProtectedRoute requiredPermission="manage_jobs">
                <EditJob />
              </ProtectedRoute>
            } />
            <Route path="/jobs/applications" element={
              <ProtectedRoute requiredPermission="manage_jobs">
                <JobApplications />
              </ProtectedRoute>
            } />
            <Route path="/jobs/:jobId/applications" element={
              <ProtectedRoute requiredPermission="manage_jobs">
                <JobApplications />
              </ProtectedRoute>
            } />
            
            {/* Company */}
            <Route path="/company" element={
              <ProtectedRoute requiredPermission="manage_company">
                <CompanyManagement />
              </ProtectedRoute>
            } />
            
            {/* Contact Messages */}
            <Route path="/contact-messages" element={
              <ProtectedRoute requiredRole="Admin">
                <ContactMessages />
              </ProtectedRoute>
            } />
            
            {/* Conversations */}
            <Route path="/conversations" element={
              <ProtectedRoute requiredPermission="send_messages">
                <Conversations />
              </ProtectedRoute>
            } />
            
            {/* Locations */}
            <Route path="/locations" element={
              <ProtectedRoute requiredPermission="manage_company">
                <LocationManagement />
              </ProtectedRoute>
            } />
            <Route path="/locations/create" element={
              <ProtectedRoute requiredPermission="manage_company">
                <CreateLocation />
              </ProtectedRoute>
            } />
            <Route path="/locations/:id/edit" element={
              <ProtectedRoute requiredPermission="manage_company">
                <EditLocation />
              </ProtectedRoute>
            } />
            
            {/* Services */}
            <Route path="/services" element={
              <ProtectedRoute requiredPermission="manage_blog">
                <ServiceManagement />
              </ProtectedRoute>
            } />
            <Route path="/services/create" element={
              <ProtectedRoute requiredPermission="manage_blog">
                <CreateService />
              </ProtectedRoute>
            } />
            <Route path="/services/:id/edit" element={
              <ProtectedRoute requiredPermission="manage_blog">
                <EditService />
              </ProtectedRoute>
            } />
            
            {/* Testimonials */}
            <Route path="/testimonials" element={
              <ProtectedRoute requiredPermission="manage_blog">
                <TestimonialManagement />
              </ProtectedRoute>
            } />
            <Route path="/testimonials/create" element={
              <ProtectedRoute requiredPermission="manage_blog">
                <CreateTestimonial />
              </ProtectedRoute>
            } />
            <Route path="/testimonials/:id/edit" element={
              <ProtectedRoute requiredPermission="manage_blog">
                <EditTestimonial />
              </ProtectedRoute>
            } />
            
            {/* Catch all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}