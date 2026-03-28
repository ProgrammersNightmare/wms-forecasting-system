import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Package, Save } from 'lucide-react'
import { inventoryAPI } from '../../api/axios'
import { PageLoader } from '../../components/Loader'

export const EditInventory = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    quantity: '',
    unit_price: '',
    location: '',
    description: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    fetchItem()
  }, [id])

  const fetchItem = async () => {
    try {
      const response = await inventoryAPI.getById(id)
      const item = response.data
      setFormData({
        name: item.name,
        sku: item.sku,
        quantity: item.quantity.toString(),
        unit_price: item.unit_price.toString(),
        location: item.location,
        description: item.description || '',
      })
    } catch (error) {
      setErrors({ fetch: 'Failed to load item data' })
    } finally {
      setLoading(false)
    }
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.sku.trim()) newErrors.sku = 'SKU is required'
    if (formData.quantity === '' || formData.quantity < 0) newErrors.quantity = 'Valid quantity required'
    if (formData.unit_price === '' || formData.unit_price < 0) newErrors.unit_price = 'Valid price required'
    if (!formData.location.trim()) newErrors.location = 'Location is required'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSaving(true)
    try {
      await inventoryAPI.update(id, {
        ...formData,
        quantity: parseInt(formData.quantity),
        unit_price: parseFloat(formData.unit_price),
      })
      // FIXED: Navigate to /dashboard/inventory instead of /inventory
      navigate('/dashboard/inventory')
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || 'Failed to update item' })
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  if (loading) return <PageLoader />

  if (errors.fetch) {
    return (
      <div className="page-container text-center">
        <p className="text-red-400 mb-4">{errors.fetch}</p>
        {/* FIXED: Navigate to /dashboard/inventory */}
        <button onClick={() => navigate('/dashboard/inventory')} className="glass-button">
          Back to Inventory
        </button>
      </div>
    )
  }

  return (
    <div className="page-container max-w-4xl mx-auto">
      {/* FIXED: Navigate to /dashboard/inventory */}
      <button
        onClick={() => navigate('/dashboard/inventory')}
        className="glass-button-secondary flex items-center gap-2 mb-6"
      >
        <ArrowLeft size={18} />
        Back to Inventory
      </button>

      <div className="glass-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
            <Package size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Edit Item</h2>
            <p className="text-white/60">Update inventory item details</p>
          </div>
        </div>

        {errors.submit && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500/30 text-red-200">
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-white/80">Item Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full glass-input ${errors.name ? 'border-red-500' : ''}`}
              />
              {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white/80">SKU *</label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                className={`w-full glass-input ${errors.sku ? 'border-red-500' : ''}`}
              />
              {errors.sku && <p className="mt-1 text-sm text-red-400">{errors.sku}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white/80">Quantity *</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="0"
                className={`w-full glass-input ${errors.quantity ? 'border-red-500' : ''}`}
              />
              {errors.quantity && <p className="mt-1 text-sm text-red-400">{errors.quantity}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white/80">Unit Price ($) *</label>
              <input
                type="number"
                name="unit_price"
                value={formData.unit_price}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={`w-full glass-input ${errors.unit_price ? 'border-red-500' : ''}`}
              />
              {errors.unit_price && <p className="mt-1 text-sm text-red-400">{errors.unit_price}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-white/80">Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className={`w-full glass-input ${errors.location ? 'border-red-500' : ''}`}
              />
              {errors.location && <p className="mt-1 text-sm text-red-400">{errors.location}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-white/80">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="w-full glass-input resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => navigate('/dashboard/inventory')}
              className="glass-button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="glass-button flex items-center gap-2"
            >
              {saving ? (
                <span className="animate-spin">⌛</span>
              ) : (
                <Save size={18} />
              )}
              Update Item
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}