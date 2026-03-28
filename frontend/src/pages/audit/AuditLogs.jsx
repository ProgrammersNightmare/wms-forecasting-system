import { useEffect, useState } from 'react'
import { Search, Filter, User, Calendar, Shield } from 'lucide-react'
import { auditAPI } from '../../api/axios'
import { PageLoader } from '../../components/Loader'
import { format } from 'date-fns'

export const AuditLogs = () => {
  const [logs, setLogs] = useState([])
  const [filteredLogs, setFilteredLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    user: '',
    action: '',
    startDate: '',
    endDate: '',
  })

  useEffect(() => {
    fetchLogs()
  }, [])

  useEffect(() => {
    let filtered = logs
    
    if (filters.user) {
      filtered = filtered.filter(log => 
        log.user_name?.toLowerCase().includes(filters.user.toLowerCase())
      )
    }
    
    if (filters.action) {
      filtered = filtered.filter(log => 
        log.action?.toLowerCase().includes(filters.action.toLowerCase())
      )
    }
    
    if (filters.startDate && filters.endDate) {
      filtered = filtered.filter(log => {
        const logDate = new Date(log.created_at)
        return logDate >= new Date(filters.startDate) && logDate <= new Date(filters.endDate)
      })
    }
    
    setFilteredLogs(filtered)
  }, [filters, logs])

  const fetchLogs = async () => {
    try {
      const response = await auditAPI.getLogs()
      // FIXED: Handle both direct array response and { logs: [] } response
      const logsData = response.data.logs || response.data || []
      setLogs(logsData)
      setFilteredLogs(logsData)
    } catch (error) {
      console.error('Failed to fetch audit logs:', error)
    } finally {
      setLoading(false)
    }
  }

  const getActionColor = (action) => {
    if (action.includes('CREATE')) return 'text-green-400 bg-green-500/20'
    if (action.includes('UPDATE')) return 'text-blue-400 bg-blue-500/20'
    if (action.includes('DELETE')) return 'text-red-400 bg-red-500/20'
    return 'text-white/60 bg-white/10'
  }

  if (loading) return <PageLoader />

  return (
    <div className="page-container">
      <div className="glass-card mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <User size={18} className="text-white/50" />
            <input
              type="text"
              placeholder="Filter by user..."
              value={filters.user}
              onChange={(e) => setFilters(prev => ({ ...prev, user: e.target.value }))}
              className="glass-input w-full"
            />
          </div>
          
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <Shield size={18} className="text-white/50" />
            <input
              type="text"
              placeholder="Filter by action..."
              value={filters.action}
              onChange={(e) => setFilters(prev => ({ ...prev, action: e.target.value }))}
              className="glass-input w-full"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-white/50" />
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
              className="glass-input"
            />
            <span className="text-white/50">to</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
              className="glass-input"
            />
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="glass-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Details</th>
                <th>IP Address</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-white/50">
                    No audit logs found
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="text-white/60 text-sm font-mono">
                      {format(new Date(log.created_at), 'yyyy-MM-dd HH:mm:ss')}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-sm font-bold">
                          {log.user_name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium">{log.user_name}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="text-white/70">{log.entity_type}</td>
                    <td className="text-white/60 text-sm max-w-xs truncate">
                      {log.details || '-'}
                    </td>
                    <td className="text-white/40 text-sm font-mono">{log.ip_address}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}