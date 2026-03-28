import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, User, Trash2, Shield, UserCheck } from 'lucide-react'
import { userAPI } from '../../api/axios'
import { PageLoader } from '../../components/Loader'

export const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteLoading, setDeleteLoading] = useState(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getAll()
      setUsers(response.data)
    } catch (error) {
      console.error('Failed to fetch users:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return
    
    setDeleteLoading(id)
    try {
      await userAPI.delete(id)
      setUsers(users.filter(user => user.id !== id))
    } catch (error) {
      alert('Failed to delete user')
    } finally {
      setDeleteLoading(null)
    }
  }

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin': return <Shield size={16} className="text-purple-400" />
      case 'Manager': return <UserCheck size={16} className="text-blue-400" />
      default: return <User size={16} className="text-green-400" />
    }
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'Admin': return 'bg-purple-500/20 text-purple-400'
      case 'Manager': return 'bg-blue-500/20 text-blue-400'
      default: return 'bg-green-500/20 text-green-400'
    }
  }

  if (loading) return <PageLoader />

  return (
    <div className="page-container">
      <div className="flex justify-between items-center mb-6">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            placeholder="Search users..."
            className="w-full glass-input"
          />
        </div>
        
        {/* FIXED: Changed from /users/create to /dashboard/users/create */}
        <Link to="/dashboard/users/create" className="glass-button flex items-center gap-2">
          <Plus size={18} />
          Create User
        </Link>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="glass-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-white/50">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                          <span className="font-bold text-white">
                            {user.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="font-medium">{user.username}</span>
                      </div>
                    </td>
                    <td className="text-white/70">{user.email}</td>
                    <td>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm ${getRoleColor(user.role)}`}>
                        {getRoleIcon(user.role)}
                        {user.role}
                      </span>
                    </td>
                    <td className="text-white/60 text-sm">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        onClick={() => handleDelete(user.id)}
                        disabled={deleteLoading === user.id}
                        className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors disabled:opacity-50"
                      >
                        {deleteLoading === user.id ? (
                          <span className="animate-spin">⌛</span>
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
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