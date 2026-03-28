import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Edit2, Trash2, AlertTriangle, Package } from 'lucide-react'
import { inventoryAPI } from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from '../../components/Loader'

export const InventoryList = () => {
  const [inventory, setInventory] = useState([])
  const [filteredInventory, setFilteredInventory] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleteLoading, setDeleteLoading] = useState(null)
  const { hasPermission } = useAuth()

  useEffect(() => {
    fetchInventory()
  }, [])

  useEffect(() => {
    const filtered = inventory.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredInventory(filtered)
  }, [searchTerm, inventory])

  const fetchInventory = async () => {
    try {
      const response = await inventoryAPI.getAll()
      setInventory(response.data)
      setFilteredInventory(response.data)
    } catch (error) {
      console.error('Failed to fetch inventory:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return
    
    setDeleteLoading(id)
    try {
      await inventoryAPI.delete(id)
      setInventory(inventory.filter(item => item.id !== id))
    } catch (error) {
      alert('Failed to delete item')
    } finally {
      setDeleteLoading(null)
    }
  }

  if (loading) return <PageLoader />

  return (
    <div className="page-container">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" size={18} />
          <input
            type="text"
            placeholder="Search by name, SKU, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full glass-input pl-10"
          />
        </div>
        
        {hasPermission('add_inventory') && (
          <Link to="/dashboard/inventory/add" className="glass-button flex items-center gap-2">
            <Plus size={18} />
            Add Item
          </Link>
        )}
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="glass-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>SKU</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-white/50">
                    <Package size={48} className="mx-auto mb-4 opacity-50" />
                    <p>No inventory items found</p>
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-glass-200 flex items-center justify-center">
                          <Package size={18} className="text-blue-400" />
                        </div>
                        <span className="font-medium">{item.name}</span>
                      </div>
                    </td>
                    <td className="font-mono text-sm text-white/70">{item.sku}</td>
                    <td>
                      <span className={`font-semibold ${item.quantity < 10 ? 'text-red-400' : 'text-green-400'}`}>
                        {item.quantity}
                      </span>
                    </td>
                    <td>${Number(item.unit_price).toFixed(2)}</td>
                    <td>{item.location}</td>
                    <td>
                      {item.quantity < 10 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs">
                          <AlertTriangle size={12} />
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">
                          In Stock
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        {hasPermission('update_inventory') && (
                          <Link
                            to={`/dashboard/inventory/edit/${item.id}`}
                            className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-400 transition-colors"
                          >
                            <Edit2 size={16} />
                          </Link>
                        )}
                        {hasPermission('delete_inventory') && (
                          <button
                            onClick={() => handleDelete(item.id)}
                            disabled={deleteLoading === item.id}
                            className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors disabled:opacity-50"
                          >
                            {deleteLoading === item.id ? (
                              <span className="animate-spin">⌛</span>
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        )}
                      </div>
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