import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ArrowDownLeft, ArrowUpRight, Calendar, Filter, RefreshCcw, AlertCircle } from 'lucide-react'
import { transactionAPI } from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from '../../components/Loader'
import { format, isWithinInterval, startOfDay, endOfDay } from 'date-fns'

export const Transactions = () => {
  const [transactions, setTransactions] = useState([])
  const [filteredTransactions, setFilteredTransactions] = useState([])
  const [filterType, setFilterType] = useState('ALL')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const { hasPermission } = useAuth()

  const fetchTransactions = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true)
    setError(null)
    try {
      const response = await transactionAPI.getAll()
      // The API returns the formatted array directly
      const data = response.data || []
      
      setTransactions(data)
      setFilteredTransactions(data)
    } catch (error) {
      console.error('Failed to fetch transactions:', error)
      setError('Could not load transactions. Please check your connection or backend status.')
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  useEffect(() => {
    let filtered = [...transactions]
    
    if (filterType !== 'ALL') {
      filtered = filtered.filter(t => t.type === filterType)
    }
    
    if (dateRange.start && dateRange.end) {
      filtered = filtered.filter(t => {
        if (!t.created_at) return false;
        const tDate = new Date(t.created_at)
        return isWithinInterval(tDate, {
          start: startOfDay(new Date(dateRange.start)),
          end: endOfDay(new Date(dateRange.end))
        })
      })
    }
    
    setFilteredTransactions(filtered)
  }, [filterType, dateRange, transactions])

  const handleRefresh = () => {
    setIsRefreshing(true)
    fetchTransactions(true)
  }

  if (loading) return <PageLoader />

  return (
    <div className="page-container">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 glass-input px-3 py-2">
            <Filter size={16} className="text-white/50" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent border-none outline-none text-sm text-white cursor-pointer"
            >
              <option value="ALL" className="bg-slate-900">All Types</option>
              <option value="IN" className="bg-slate-900">Stock In</option>
              <option value="OUT" className="bg-slate-900">Stock Out</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-white/50" />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="glass-input py-1.5 text-sm"
            />
            <span className="text-white/50">to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="glass-input py-1.5 text-sm"
            />
          </div>

          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={`p-2 rounded-lg glass-card hover:bg-white/10 transition-all ${isRefreshing ? 'animate-spin' : ''}`}
            title="Refresh Data"
          >
            <RefreshCcw size={18} />
          </button>
        </div>

        {hasPermission('create_transaction') && (
          <div className="flex gap-3">
            <Link to="/dashboard/transactions/stock-in" className="glass-button flex items-center gap-2 bg-gradient-to-r from-green-500/80 to-green-600/80 hover:from-green-500 hover:to-green-600 transition-all">
              <Plus size={18} />
              Stock In
            </Link>
            <Link to="/dashboard/transactions/stock-out" className="glass-button flex items-center gap-2 bg-gradient-to-r from-orange-500/80 to-orange-600/80 hover:from-orange-500 hover:to-orange-600 transition-all">
              <Plus size={18} />
              Stock Out
            </Link>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500/50 flex items-center gap-3 text-red-200">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      <div className="glass-card overflow-hidden border border-white/10 shadow-2xl">
        <div className="overflow-x-auto px-4 py-2">
          <table className="glass-table w-full text-left">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-4 px-2">Type</th>
                <th>Item</th>
                <th>Quantity</th>
                <th>Reference</th>
                <th>User</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-white/50">
                    <div className="flex flex-col items-center gap-2">
                      <p>No transactions found for the selected period.</p>
                      {transactions.length > 0 && <button onClick={() => {setFilterType('ALL'); setDateRange({start:'', end:''})}} className="text-teal-400 text-sm hover:underline">Clear all filters</button>}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 px-2">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                        transaction.type === 'IN' 
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                          : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                      }`}>
                        {transaction.type === 'IN' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                        {transaction.type === 'IN' ? 'Stock In' : 'Stock Out'}
                      </span>
                    </td>
                    <td className="font-medium text-white/90">
                      <div>
                        {transaction.item_name}
                        <div className="text-[10px] text-white/40 font-mono uppercase tracking-tighter">{transaction.sku}</div>
                      </div>
                    </td>
                    <td className="font-bold text-white">{transaction.quantity}</td>
                    <td className="text-white/60 text-xs italic max-w-[150px] truncate" title={transaction.reference}>
                      {transaction.reference || '-'}
                    </td>
                    <td className="text-white/60 text-sm">{transaction.user_name}</td>
                    <td className="text-white/60 text-sm">
                      {transaction.created_at ? format(new Date(transaction.created_at), 'MMM dd, yyyy HH:mm') : 'N/A'}
                    </td>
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