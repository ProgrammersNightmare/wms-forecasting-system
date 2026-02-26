import { useState, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Sidebar } from '../components/Sidebar'
import { Navbar } from '../components/Navbar'
import { ProtectedRoute } from '../components/ProtectedRoute'

// Pages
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

const routeTitles = {
  '/': 'Dashboard',
  '/inventory': 'Inventory Management',
  '/inventory/add': 'Add Inventory',
  '/inventory/edit': 'Edit Inventory',
  '/transactions': 'Transactions',
  '/transactions/stock-in': 'Stock In',
  '/transactions/stock-out': 'Stock Out',
  '/users': 'User Management',
  '/users/create': 'Create User',
  '/reports': 'Reports',
  '/forecast': 'Demand Forecasting',
  '/audit': 'Audit Logs',
  '/settings': 'Settings',
}

export const DashboardLayout = () => {
  const location = useLocation()
  const [pageTitle, setPageTitle] = useState('Dashboard')

  useEffect(() => {
    const path = location.pathname
    const title = routeTitles[path] || 
      (path.startsWith('/inventory/edit') ? 'Edit Inventory' : 'Dashboard')
    setPageTitle(title)
  }, [location])

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <Navbar title={pageTitle} />
        
        <main className="flex-1 overflow-y-auto glass-scrollbar p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            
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
            
            <Route path="/audit" element={
              <ProtectedRoute requiredRole="Admin">
                <AuditLogs />
              </ProtectedRoute>
            } />
            
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}