import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowDownLeft, Package, Printer, CheckCircle } from 'lucide-react'
import { inventoryAPI, transactionAPI } from '../../api/axios'

export const StockIn = () => {
  const navigate = useNavigate()
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetchingInventory, setFetchingInventory] = useState(true)
  const [showReceipt, setShowReceipt] = useState(false)
  const [receiptData, setReceiptData] = useState(null)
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
      setInventory(response.data)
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
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const response = await transactionAPI.create({
        ...formData,
        quantity: parseInt(formData.quantity),
        type: 'IN',
      })
      
      setReceiptData(response.data.receipt)
      setShowReceipt(true)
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

  const printReceipt = () => {
    window.print()
  }

  const selectedItem = inventory.find(item => item.id === parseInt(formData.inventory_id))

  if (fetchingInventory) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
      </div>
    )
  }

  if (showReceipt && receiptData) {
    return (
      <div className="page-container max-w-2xl mx-auto">
        <div className="glass-card print:shadow-none print:border-none" id="receipt">
          <div className="text-center mb-6 border-b border-white/10 pb-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-green-500/20 flex items-center justify-center mb-4">
              <CheckCircle size={32} className="text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-green-400">Stock In Successful</h2>
            <p className="text-white/60 mt-2">Receipt #{receiptData.number}</p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/60">Date</span>
              <span className="font-medium">{new Date(receiptData.date).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/60">Item</span>
              <span className="font-medium">{receiptData.item}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/60">SKU</span>
              <span className="font-medium font-mono">{receiptData.sku}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/60">Quantity</span>
              <span className="font-bold text-green-400">+{receiptData.quantity}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/60">Previous Stock</span>
              <span className="font-medium">{receiptData.previous_stock}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/60">New Stock</span>
              <span className="font-bold text-blue-400">{receiptData.new_stock}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/60">Unit Price</span>
              <span className="font-medium">${receiptData.unit_price}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/60">Total Value</span>
              <span className="font-bold">${receiptData.total_value.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-white/60">Processed By</span>
              <span className="font-medium">{receiptData.processed_by}</span>
            </div>
          </div>

          <div className="flex gap-4 print:hidden">
            <button
              onClick={printReceipt}
              className="flex-1 glass-button flex items-center justify-center gap-2"
            >
              <Printer size={18} />
              Print Receipt
            </button>
            <button
              onClick={() => navigate('/dashboard/transactions')}
              className="flex-1 glass-button-secondary"
            >
              Back to Transactions
            </button>
          </div>
        </div>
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
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
            <ArrowDownLeft size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Stock In</h2>
            <p className="text-white/60">Add stock to inventory</p>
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
                  {item.name} (Current: {item.quantity} units)
                </option>
              ))}
            </select>
            {errors.inventory_id && <p className="mt-1 text-sm text-red-400">{errors.inventory_id}</p>}
          </div>

          {selectedItem && (
            <div className="p-4 rounded-lg bg-glass-100 border border-white/10">
              <div className="flex items-center gap-3">
                <Package size={20} className="text-blue-400" />
                <div>
                  <p className="font-medium">{selectedItem.name}</p>
                  <p className="text-sm text-white/60">SKU: {selectedItem.sku} • Location: {selectedItem.location}</p>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2 text-white/80">Quantity to Add *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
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
              placeholder="e.g., PO-2024-001"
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
              className="glass-button flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600"
            >
              {loading ? (
                <span className="animate-spin">⌛</span>
              ) : (
                <>
                  <ArrowDownLeft size={18} />
                  Confirm Stock In
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}