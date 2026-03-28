import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, User, Clock, Twitter, Linkedin, Facebook } from 'lucide-react'
import { publicAPI } from '../../api/axios'

// Demo posts data
const demoPosts = {
  'future-warehouse-automation-2024': {
    id: 1,
    title: 'The Future of Warehouse Automation in 2024',
    slug: 'future-warehouse-automation-2024',
    content: `
      <p>Warehouse automation is rapidly evolving, driven by advances in artificial intelligence, robotics, and IoT technologies. In 2024, we're seeing unprecedented adoption rates as businesses seek to optimize operations and reduce costs.</p>
      
      <h2>The Rise of Autonomous Mobile Robots (AMRs)</h2>
      <p>AMRs are becoming the backbone of modern warehouses. Unlike traditional automated guided vehicles (AGVs), these robots can navigate dynamically without fixed paths, making them ideal for flexible warehouse layouts.</p>
      
      <h2>AI-Powered Inventory Management</h2>
      <p>Machine learning algorithms are now capable of predicting demand patterns with remarkable accuracy. This enables warehouses to optimize stock levels automatically, reducing both overstock and stockout situations.</p>
      
      <h2>Drone Technology</h2>
      <p>Inventory drones are taking to the skies inside warehouses, conducting cycle counts and locating items with speed and precision that humans cannot match.</p>
    `,
    author: 'Sarah Chen',
    created_at: '2024-01-15T10:00:00Z',
    read_time: '8 min read',
    category: { name: 'Technology', slug: 'technology' },
    featured_image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=80'
  }
}

export const PublicBlogPost = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [relatedPosts, setRelatedPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPost()
  }, [slug])

  const fetchPost = async () => {
    try {
      setLoading(true)
      const response = await publicAPI.getBlogPost(slug)
      
      if (response.data) {
        setPost(response.data)
      } else if (demoPosts[slug]) {
        // Use demo post if API returns empty
        setPost(demoPosts[slug])
      } else {
        // Default demo post
        setPost(demoPosts['future-warehouse-automation-2024'])
      }
      
      // Fetch related posts
      try {
        const related = await publicAPI.getBlogPosts({ limit: 3 })
        if (related.data?.posts?.length > 0) {
          setRelatedPosts(related.data.posts.filter(p => p.slug !== slug).slice(0, 3))
        }
      } catch (e) {
        console.log('Related posts fetch failed')
      }
    } catch (error) {
      console.error('Failed to fetch post:', error)
      // Use demo post on error
      if (demoPosts[slug]) {
        setPost(demoPosts[slug])
      } else {
        setPost(demoPosts['future-warehouse-automation-2024'])
      }
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    } catch (e) {
      return dateString
    }
  }

  const handleShare = (platform) => {
    const url = window.location.href
    const text = post?.title || ''
    
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
    }
    
    window.open(shareUrls[platform], '_blank', 'width=600,height=400')
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    )
  }

  if (!post) return null

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      {/* Header with Background */}
      <section className="relative py-24 overflow-hidden">
        {post.featured_image && (
          <div className="absolute inset-0">
            <img 
              src={post.featured_image} 
              alt=""
              className="w-full h-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/80 to-slate-950" />
          </div>
        )}
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors mb-8"
          >
            <ArrowLeft size={20} />
            Back to Blog
          </Link>

          {post.category && (
            <span className="inline-block px-4 py-1 bg-cyan-500/20 text-cyan-400 text-sm font-semibold rounded-full mb-6">
              {post.category.name}
            </span>
          )}

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-slate-400">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold">
                {post.author?.charAt(0) || 'A'}
              </div>
              <div>
                <p className="text-white font-medium">{post.author || 'Admin'}</p>
                <p className="text-sm">Author</p>
              </div>
            </div>
            <span className="flex items-center gap-2">
              <Calendar size={18} />
              {formatDate(post.created_at)}
            </span>
            <span className="flex items-center gap-2">
              <Clock size={18} />
              {post.read_time || '5 min read'}
            </span>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid lg:grid-cols-[1fr,280px] gap-12">
          {/* Main Content */}
          <article>
            <div 
              className="prose prose-lg prose-invert max-w-none prose-headings:text-white prose-p:text-slate-300 prose-a:text-cyan-400 hover:prose-a:text-cyan-300 prose-strong:text-white prose-blockquote:border-cyan-500 prose-blockquote:bg-slate-900/50 prose-blockquote:rounded-r-xl prose-code:text-cyan-400 prose-pre:bg-slate-900 prose-pre:border prose-pre:border-white/10"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Share */}
            <div className="mt-12 pt-8 border-t border-white/10">
              <p className="text-slate-400 mb-4">Share this article</p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleShare('twitter')}
                  className="w-12 h-12 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-cyan-500 hover:text-white hover:border-cyan-500 transition-all"
                >
                  <Twitter size={20} />
                </button>
                <button
                  onClick={() => handleShare('linkedin')}
                  className="w-12 h-12 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all"
                >
                  <Linkedin size={20} />
                </button>
                <button
                  onClick={() => handleShare('facebook')}
                  className="w-12 h-12 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-blue-700 hover:text-white hover:border-blue-700 transition-all"
                >
                  <Facebook size={20} />
                </button>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-8">
            {relatedPosts.length > 0 && (
              <div className="bg-slate-900 rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-bold text-white mb-4">Related Articles</h3>
                <div className="space-y-4">
                  {relatedPosts.map((related) => (
                    <Link
                      key={related.id}
                      to={`/blog/${related.slug}`}
                      className="block group"
                    >
                      <h4 className="text-white font-medium group-hover:text-cyan-400 transition-colors line-clamp-2 mb-2">
                        {related.title}
                      </h4>
                      <p className="text-sm text-slate-500">{formatDate(related.created_at)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-2xl p-6 border border-cyan-500/30">
              <h3 className="text-lg font-bold text-white mb-2">Stay Updated</h3>
              <p className="text-slate-400 text-sm mb-4">Get the latest insights delivered to your inbox.</p>
              <Link
                to="/contact"
                className="block w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-center font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
              >
                Subscribe
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}