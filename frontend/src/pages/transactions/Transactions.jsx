import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ArrowDownLeft, ArrowUpRight, Calendar, Filter } from 'lucide-react'
import { transactionAPI } from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from '../../components/Loader'
import { format } from 'date-fns'

export const Transactions = () => {
  const [transactions, setTransactions] = useState([])
  const [filteredTransactions, setFilteredTransactions] = useState([])
  const [filterType, setFilterType] = useState('ALL')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [loading, setLoading] = useState(true)
  const { hasPermission } = useAuth()

  useEffect(() => {
    fetchTransactions()
  }, [])

  useEffect(() => {
    let filtered = transactions
    
    if (filterType !== 'ALL') {
      filtered = filtered.filter(t => t.type === filterType)
    }
    
    if (dateRange.start && dateRange.end) {
      filtered = filtered.filter(t => {
        const tDate = new Date(t.created_at)
        return tDate >= new Date(dateRange.start) && tDate <= new Date(dateRange.end)
      })
    }
    
    setFilteredTransactions(filtered)
  }, [filterType, dateRange, transactions])

  const fetchTransactions = async () => {
    try {
      const response = await transactionAPI.getAll()
      setTransactions(response.data)
      setFilteredTransactions(response.data)
    } catch (error) {
      console.error('Failed to fetch transactions:', error)
    } finally {
      setLoading(false)
    }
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
              className="bg-transparent border-none outline-none text-sm"
            >
              <option value="ALL" className="bg-slate-800">All Types</option>
              <option value="IN" className="bg-slate-800">Stock In</option>
              <option value="OUT" className="bg-slate-800">Stock Out</option>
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
        </div>

        {hasPermission('create_transaction') && (
          <div className="flex gap-3">
            <Link to="/transactions/stock-in" className="glass-button flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600">
              <Plus size={18} />
              Stock In
            </Link>
            <Link to="/transactions/stock-out" className="glass-button flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600">
              <Plus size={18} />
              Stock Out
            </Link>
          </div>
        )}
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="glass-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Item</th>
                <th>Quantity</th>
                <th>Reference</th>
                <th>User</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-white/50">
                    No transactions found
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm ${
                        transaction.type === 'IN' 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-orange-500/20 text-orange-400'
                      }`}>
                        {transaction.type === 'IN' ? (
                          <ArrowDownLeft size={14} />
                        ) : (
                          <ArrowUpRight size={14} />
                        )}
                        {transaction.type === 'IN' ? 'Stock In' : 'Stock Out'}
                      </span>
                    </td>
                    <td className="font-medium">{transaction.item_name}</td>
                    <td className="font-semibold">{transaction.quantity}</td>
                    <td className="text-white/60 text-sm">{transaction.reference || '-'}</td>
                    <td className="text-white/60 text-sm">{transaction.user_name}</td>
                    <td className="text-white/60 text-sm">
                      {format(new Date(transaction.created_at), 'MMM dd, yyyy HH:mm')}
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