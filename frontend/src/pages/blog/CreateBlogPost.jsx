import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Image, Eye, Send } from 'lucide-react'
import { blogAPI, publicAPI } from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

export const CreateBlogPost = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState(null)
  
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
  }, [])

  const fetchCategories = async () => {
    try {
      setError(null)
      // Try public API first for categories
      const response = await publicAPI.getBlogCategories()
      console.log('Categories fetched:', response.data)
      setCategories(response.data || [])
    } catch (error) {
      console.error('Failed to fetch categories:', error)
      // Don't show error for categories - just empty dropdown
      setCategories([])
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const generateSlug = (title) => {
    return title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }

  const handleTitleChange = (e) => {
    const title = e.target.value
    setFormData(prev => ({
      ...prev,
      title,
      slug: generateSlug(title)
    }))
  }

  const validateForm = () => {
    if (!formData.title.trim()) {
      alert('Title is required')
      return false
    }
    if (!formData.slug.trim()) {
      alert('Slug is required')
      return false
    }
    if (!formData.content.trim()) {
      alert('Content is required')
      return false
    }
    return true
  }

  const handleSaveDraft = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    
    setSaving(true)
    setError(null)

    try {
      const dataToSave = {
        ...formData,
        status: 'draft'
      }
      console.log('Saving draft:', dataToSave)
      await blogAPI.createPost(dataToSave)
      alert('Draft saved successfully!')
      navigate('/dashboard/blog')
    } catch (error) {
      console.error('Failed to save draft:', error)
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to save draft'
      console.error('Server error details:', error.response?.data)
      setError(errorMsg)
      alert('Error: ' + errorMsg)
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    
    setPublishing(true)
    setError(null)

    try {
      const dataToPublish = {
        ...formData,
        status: 'published'
      }
      console.log('Publishing:', dataToPublish)
      await blogAPI.createPost(dataToPublish)
      alert('Blog post published successfully!')
      navigate('/dashboard/blog')
    } catch (error) {
      console.error('Failed to publish:', error)
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to publish post'
      console.error('Server error details:', error.response?.data)
      setError(errorMsg)
      alert('Error: ' + errorMsg)
    } finally {
      setPublishing(false)
    }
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
            <h2 className="text-2xl font-bold">Create Blog Post</h2>
            <p className="text-white/60">Write a new blog article</p>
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
          <button
            onClick={handleSaveDraft}
            disabled={saving || publishing}
            className="glass-button-secondary flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? 'Saving...' : 'Save Draft'}
          </button>
          <button
            onClick={handlePublish}
            disabled={saving || publishing}
            className="glass-button flex items-center gap-2 disabled:opacity-50 bg-green-600 hover:bg-green-700"
          >
            <Send size={18} />
            {publishing ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200">
          <strong>Error:</strong> {error}
        </div>
      )}

      {preview ? (
        // Preview Mode
        <div className="glass-card p-8 max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-4">{formData.title || 'Untitled'}</h1>
          {formData.featured_image && (
            <img src={formData.featured_image} alt="" className="w-full h-64 object-cover rounded-lg mb-6" />
          )}
          <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: formData.content }} />
        </div>
      ) : (
        // Edit Mode
        <form className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleTitleChange}
                    required
                    className="glass-input w-full"
                    placeholder="Enter post title"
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
                    placeholder="url-friendly-slug"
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
                    placeholder="Brief summary of the post"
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
                    placeholder="Write your post content here (HTML supported)"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Publish Settings */}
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

            {/* Category */}
            <div className="glass-card">
              <h3 className="font-semibold mb-4">Category</h3>
              {categories.length === 0 ? (
                <div className="text-sm text-white/40 mb-2">No categories available. Create one in Blog Management.</div>
              ) : null}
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

            {/* Featured Image */}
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
                placeholder="https://example.com/image.jpg"
              />
              {formData.featured_image && (
                <img
                  src={formData.featured_image}
                  alt="Preview"
                  className="mt-3 w-full h-32 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.style.display = 'none'
                  }}
                />
              )}
            </div>

            {/* SEO */}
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