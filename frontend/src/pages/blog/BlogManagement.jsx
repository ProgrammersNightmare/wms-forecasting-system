import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, Trash2, Eye, Calendar, User, Search, Filter } from 'lucide-react'
import { blogAPI, publicAPI } from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from '../../components/Loader'

export const BlogManagement = () => {
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, published, draft
  const [searchQuery, setSearchQuery] = useState('')
  const { user, hasRole } = useAuth()

  useEffect(() => {
    fetchPosts()
    fetchCategories()
  }, [])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const params = {}
      if (filter !== 'all') params.status = filter
      
      const response = await blogAPI.getAllPostsAdmin(params)
      setPosts(response.data.posts || [])
    } catch (error) {
      console.error('Failed to fetch posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await publicAPI.getBlogCategories()
      setCategories(response.data || [])
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return
    
    try {
      await blogAPI.deletePost(id)
      fetchPosts()
    } catch (error) {
      console.error('Failed to delete post:', error)
      alert('Failed to delete post')
    }
  }

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId)
    return category?.name || 'Uncategorized'
  }

  const filteredPosts = posts.filter(post => {
    if (searchQuery) {
      return post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
             post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
    }
    return true
  })

  const canEdit = (post) => {
    // Admin and Manager can edit all
    if (hasRole('Admin') || hasRole('Manager')) return true
    // ContentCreator can only edit their own
    if (hasRole('ContentCreator') && post.author_id === user.id) return true
    return false
  }

  const canDelete = (post) => {
    // Only Admin and Manager can delete
    if (hasRole('Admin') || hasRole('Manager')) return true
    // ContentCreator can delete their own drafts
    if (hasRole('ContentCreator') && post.author_id === user.id && post.status === 'draft') return true
    return false
  }

  if (loading) return <PageLoader />

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold">Blog Management</h2>
          <p className="text-white/60">Create and manage blog posts</p>
        </div>
        <Link
          to="/dashboard/blog/create"
          className="glass-button flex items-center gap-2"
        >
          <Plus size={18} />
          New Post
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-white/40" size={18} />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-input w-full pl-10"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'published', 'draft', 'archived'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'glass-button-secondary'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Posts Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="glass-table">
            <thead>
              <tr>
                <th>Post</th>
                <th>Category</th>
                <th>Author</th>
                <th>Status</th>
                <th>Date</th>
                <th>Views</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-white/50">
                    No posts found. Create your first post!
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {post.featured_image && (
                          <img
                            src={post.featured_image}
                            alt=""
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        )}
                        <div>
                          <p className="font-medium">{post.title}</p>
                          <p className="text-sm text-white/50 line-clamp-1">{post.excerpt}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded text-sm">
                        {getCategoryName(post.category_id)}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-sm font-bold">
                          {post.author?.username?.charAt(0).toUpperCase()}
                        </div>
                        <span>{post.author?.username}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`px-2 py-1 rounded text-sm font-medium ${
                        post.status === 'published' ? 'bg-green-500/20 text-green-400' :
                        post.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {post.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="text-white/60 text-sm">
                      {new Date(post.published_at || post.created_at).toLocaleDateString()}
                    </td>
                    <td className="text-white/60">{post.view_count}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <a
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg hover:bg-white/10 text-blue-400"
                          title="View on site"
                        >
                          <Eye size={16} />
                        </a>
                        {canEdit(post) && (
                          <Link
                            to={`/dashboard/blog/edit/${post.id}`}
                            className="p-2 rounded-lg hover:bg-white/10 text-green-400"
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </Link>
                        )}
                        {canDelete(post) && (
                          <button
                            onClick={() => handleDelete(post.id)}
                            className="p-2 rounded-lg hover:bg-white/10 text-red-400"
                            title="Delete"
                          >
                            <Trash2 size={16} />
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