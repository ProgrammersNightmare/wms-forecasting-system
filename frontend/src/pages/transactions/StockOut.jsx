import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Package, AlertTriangle } from 'lucide-react'
import { inventoryAPI, transactionAPI } from '../../api/axios'

export const StockOut = () => {
  const navigate = useNavigate()
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetchingInventory, setFetchingInventory] = useState(true)
  const [formData, setFormData] = useState({
    inventory_id: '',
    quantity: '',
    reference: '',
    notes: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    fetchInventory()
  }, [])

  const fetchInventory = async () => {
    try {
      const response = await inventoryAPI.getAll()
      setInventory(response.data.filter(item => item.quantity > 0))
    } catch (error) {
      setErrors({ fetch: 'Failed to load inventory' })
    } finally {
      setFetchingInventory(false)
    }
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.inventory_id) newErrors.inventory_id = 'Please select an item'
    if (!formData.quantity || parseInt(formData.quantity) <= 0) {
      newErrors.quantity = 'Valid quantity required'
    }
    
    const selectedItem = inventory.find(item => item.id === parseInt(formData.inventory_id))
    if (selectedItem && parseInt(formData.quantity) > selectedItem.quantity) {
      newErrors.quantity = `Insufficient stock. Available: ${selectedItem.quantity}`
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      await transactionAPI.create({
        ...formData,
        quantity: parseInt(formData.quantity),
        type: 'OUT',
      })
      navigate('/dashboard/transactions')
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || 'Failed to create transaction' })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const selectedItem = inventory.find(item => item.id === parseInt(formData.inventory_id))

  if (fetchingInventory) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
      </div>
    )
  }

  return (
    <div className="page-container max-w-2xl mx-auto">
      <button
        onClick={() => navigate('/dashboard/transactions')}
        className="glass-button-secondary flex items-center gap-2 mb-6"
      >
        <ArrowLeft size={18} />
        Back to Transactions
      </button>

      <div className="glass-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
            <ArrowUpRight size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Stock Out</h2>
            <p className="text-white/60">Remove stock from inventory</p>
          </div>
        </div>

        {errors.submit && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500/30 text-red-200">
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-white/80">Select Item *</label>
            <select
              name="inventory_id"
              value={formData.inventory_id}
              onChange={handleChange}
              className={`w-full glass-input ${errors.inventory_id ? 'border-red-500' : ''}`}
            >
              <option value="">Choose an item...</option>
              {inventory.map(item => (
                <option key={item.id} value={item.id} className="bg-slate-800">
                  {item.name} (Available: {item.quantity} units)
                </option>
              ))}
            </select>
            {errors.inventory_id && <p className="mt-1 text-sm text-red-400">{errors.inventory_id}</p>}
          </div>

          {selectedItem && (
            <div className="p-4 rounded-lg bg-glass-100 border border-white/10">
              <div className="flex items-center gap-3">
                <Package size={20} className="text-blue-400" />
                <div className="flex-1">
                  <p className="font-medium">{selectedItem.name}</p>
                  <p className="text-sm text-white/60">SKU: {selectedItem.sku}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-400">{selectedItem.quantity}</p>
                  <p className="text-xs text-white/60">Available</p>
                </div>
              </div>
              {selectedItem.quantity < 10 && (
                <div className="mt-3 flex items-center gap-2 text-orange-400 text-sm">
                  <AlertTriangle size={14} />
                  <span>Low stock warning</span>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2 text-white/80">Quantity to Remove *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              max={selectedItem?.quantity || ''}
              className={`w-full glass-input ${errors.quantity ? 'border-red-500' : ''}`}
              placeholder="Enter quantity"
            />
            {errors.quantity && <p className="mt-1 text-sm text-red-400">{errors.quantity}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-white/80">Reference Number</label>
            <input
              type="text"
              name="reference"
              value={formData.reference}
              onChange={handleChange}
              className="w-full glass-input"
              placeholder="e.g., SO-2024-001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-white/80">Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="3"
              className="w-full glass-input resize-none"
              placeholder="Optional notes..."
            />
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => navigate('/dashboard/transactions')}
              className="glass-button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="glass-button flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600"
            >
              {loading ? (
                <span className="animate-spin">⌛</span>
              ) : (
                <>
                  <ArrowUpRight size={18} />
                  Confirm Stock Out
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}