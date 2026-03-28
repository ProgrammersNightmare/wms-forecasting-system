import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Calendar, Clock, ArrowRight, Search, BookOpen } from 'lucide-react'
import { publicAPI } from '../../api/axios'
import aiImg from '../../assets/Leveraging-Artificial-Intelligence-to-Optimize-E-commerce-Inventory-Management-Image-raw.png'

// Demo news for tenant
const demoNews = [
  {
    id: 1,
    title: 'New Warehouse Facility Opens in Downtown',
    slug: 'new-warehouse-opens',
    excerpt: 'We are excited to announce the opening of our newest 20,000 sq ft facility to better serve our growing client base.',
    author: 'Management',
    created_at: '2024-01-15T10:00:00Z',
    read_time: '3 min read',
    category: { name: 'Company News', slug: 'news' },
    featured_image: aiImg
  },
  {
    id: 2,
    title: 'Achieving 99.9% On-Time Delivery Rate',
    slug: 'delivery-milestone',
    excerpt: 'Our team has reached a new milestone with industry-leading delivery performance thanks to process improvements.',
    author: 'Operations Team',
    created_at: '2024-01-10T14:30:00Z',
    read_time: '4 min read',
    category: { name: 'Achievements', slug: 'achievements' },
    featured_image: aiImg
  },
  {
    id: 3,
    title: 'Holiday Season Logistics: How We Prepared',
    slug: 'holiday-preparation',
    excerpt: 'A behind-the-scenes look at how our team handled the busiest season of the year.',
    author: 'Logistics Manager',
    created_at: '2023-12-28T11:00:00Z',
    read_time: '5 min read',
    category: { name: 'Insights', slug: 'insights' },
    featured_image: aiImg
  }
]

const getAuthorName = (post) => {
  if (!post.author) return 'Admin'
  if (typeof post.author === 'string') return post.author
  if (typeof post.author === 'object' && post.author !== null) {
    return post.author.name || post.author.firstName || 'Admin'
  }
  return 'Admin'
}

const getAuthorInitial = (post) => {
  const name = getAuthorName(post)
  return name.charAt(0).toUpperCase()
}

export const PublicBlog = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await publicAPI.getBlogPosts()
      if (response.data?.posts?.length > 0) {
        setPosts(response.data.posts)
      } else {
        setPosts(demoNews)
      }
    } catch (error) {
      setPosts(demoNews)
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

  const filteredPosts = posts.filter(post => 
    post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-950 pt-20">
      {/* Hero */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={aiImg}
            alt="News"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/90 to-slate-950" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/20 text-cyan-400 text-sm font-medium mb-6">
              <BookOpen size={16} />
              Latest Updates
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white">
              Company{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
                News
              </span>
            </h1>
            <p className="text-xl text-slate-400">
              Stay updated with our latest announcements, achievements, and industry insights.
            </p>
          </div>
        </div>
      </section>

      {/* Search */}
      <section className="py-8 border-y border-white/5 bg-slate-900 sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search news..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-950 border border-white/10 rounded-full text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
        </div>
      </section>

      {/* News Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-slate-400 text-lg">No news articles found.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post, index) => (
                <article
                  key={post.id || index}
                  className="group bg-slate-900 rounded-3xl overflow-hidden border border-white/10 hover:border-cyan-500/30 transition-all duration-500"
                >
                  <div className="relative h-48 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent z-10" />
                    <img
                      src={post.featured_image || aiImg}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    {post.category && (
                      <span className="absolute top-4 left-4 z-20 px-3 py-1 bg-cyan-500/90 text-white text-xs font-semibold rounded-full">
                        {typeof post.category === 'object' ? post.category.name : post.category}
                      </span>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-4 text-sm text-slate-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {formatDate(post.created_at)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {post.read_time || '3 min read'}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                      {post.title}
                    </h2>
                    
                    <p className="text-slate-400 text-sm mb-4 line-clamp-3">
                      {post.excerpt || ''}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white text-sm font-bold">
                          {getAuthorInitial(post)}
                        </div>
                        <span className="text-sm text-slate-400">{getAuthorName(post)}</span>
                      </div>

                      <Link
                        to={`/blog/${post.slug}`}
                        className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 text-sm font-medium"
                      >
                        Read <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}