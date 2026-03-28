import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Image, Eye, Trash2 } from 'lucide-react'
import { blogAPI, publicAPI } from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

export const EditBlogPost = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, hasRole } = useAuth()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [preview, setPreview] = useState(false)
  
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featured_image: '',
    category_id: '',
    is_public: true,
    status: 'draft',
    meta_title: '',
    meta_description: ''
  })

  useEffect(() => {
    fetchCategories()
    fetchPost()
  }, [id])

  const fetchCategories = async () => {
    try {
      const response = await publicAPI.getBlogCategories()
      setCategories(response.data || [])
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }

  const fetchPost = async () => {
    try {
      const response = await blogAPI.getAllPostsAdmin()
      const post = response.data.posts.find(p => p.id === parseInt(id))
      
      if (!post) {
        alert('Post not found')
        navigate('/dashboard/blog')
        return
      }

      setFormData({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || '',
        content: post.content,
        featured_image: post.featured_image || '',
        category_id: post.category_id || '',
        is_public: post.is_public,
        status: post.status,
        meta_title: post.meta_title || '',
        meta_description: post.meta_description || ''
      })
    } catch (error) {
      console.error('Failed to fetch post:', error)
      alert('Failed to load post')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      await blogAPI.updatePost(id, formData)
      alert('Blog post updated successfully!')
      navigate('/dashboard/blog')
    } catch (error) {
      console.error('Failed to update post:', error)
      alert(error.response?.data?.message || 'Failed to update post')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return
    
    try {
      await blogAPI.deletePost(id)
      alert('Post deleted successfully')
      navigate('/dashboard/blog')
    } catch (error) {
      console.error('Failed to delete post:', error)
      alert('Failed to delete post')
    }
  }

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/blog')}
            className="p-2 rounded-lg hover:bg-white/10"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold">Edit Blog Post</h2>
            <p className="text-white/60">Update blog article</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setPreview(!preview)}
            className="glass-button-secondary flex items-center gap-2"
          >
            <Eye size={18} />
            {preview ? 'Edit' : 'Preview'}
          </button>
          {(hasRole('Admin') || hasRole('Manager')) && (
            <button
              onClick={handleDelete}
              className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/30 flex items-center gap-2"
            >
              <Trash2 size={18} />
              Delete
            </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="glass-button flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {preview ? (
        <div className="glass-card p-8 max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-4">{formData.title}</h1>
          {formData.featured_image && (
            <img src={formData.featured_image} alt="" className="w-full h-64 object-cover rounded-lg mb-6" />
          )}
          <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: formData.content }} />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="glass-input w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Slug *</label>
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    required
                    className="glass-input w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Excerpt</label>
                  <textarea
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleChange}
                    rows={3}
                    className="glass-input w-full resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Content *</label>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    required
                    rows={15}
                    className="glass-input w-full resize-none font-mono text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card">
              <h3 className="font-semibold mb-4">Publish Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="glass-input w-full"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="is_public"
                    checked={formData.is_public}
                    onChange={handleChange}
                    className="w-4 h-4 rounded"
                  />
                  <label className="text-sm">Visible on public site</label>
                </div>
              </div>
            </div>

            <div className="glass-card">
              <h3 className="font-semibold mb-4">Category</h3>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className="glass-input w-full"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="glass-card">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Image size={18} />
                Featured Image
              </h3>
              <input
                type="url"
                name="featured_image"
                value={formData.featured_image}
                onChange={handleChange}
                className="glass-input w-full"
              />
              {formData.featured_image && (
                <img
                  src={formData.featured_image}
                  alt="Preview"
                  className="mt-3 w-full h-32 object-cover rounded-lg"
                />
              )}
            </div>

            <div className="glass-card">
              <h3 className="font-semibold mb-4">SEO</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Meta Title</label>
                  <input
                    type="text"
                    name="meta_title"
                    value={formData.meta_title}
                    onChange={handleChange}
                    className="glass-input w-full text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Meta Description</label>
                  <textarea
                    name="meta_description"
                    value={formData.meta_description}
                    onChange={handleChange}
                    rows={2}
                    className="glass-input w-full text-sm resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}