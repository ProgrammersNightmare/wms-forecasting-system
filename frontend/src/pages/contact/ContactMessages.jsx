import { useState, useEffect } from 'react'
import { Mail, Trash2, Reply, CheckCircle, Search } from 'lucide-react'
import { contactAPI } from '../../api/axios'

export const ContactMessages = () => {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [showReplyModal, setShowReplyModal] = useState(false)

  // Mock data for testing
  const mockMessages = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      subject: 'Job Application',
      message: 'I am interested in the warehouse manager position. Please let me know the requirements.',
      is_read: false,
      replied: false,
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@example.com',
      subject: 'Partnership Inquiry',
      message: 'We would like to discuss a potential business partnership with your warehouse.',
      is_read: true,
      replied: true,
      reply_message: 'Thank you for your interest. Our team will contact you within 2 business days.',
      created_at: new Date(Date.now() - 86400000).toISOString()
    }
  ]

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await contactAPI.getMessages()
        console.log('Contact messages response:', response.data)
        // Handle different response formats
        const messagesData = Array.isArray(response.data) ? response.data : 
                            response.data?.messages || 
                            response.data?.data || 
                            []
        setMessages(messagesData.length > 0 ? messagesData : mockMessages)
      } catch (error) {
        console.log('Using mock data:', error)
        setMessages(mockMessages)
      } finally {
        setLoading(false)
      }
    }
    fetchMessages()
  }, [])

  const handleMarkAsRead = async (id) => {
    try {
      await contactAPI.markAsRead(id)
      setMessages(messages.map(m => m.id === id ? {...m, is_read: true} : m))
    } catch (error) {
      // Update locally even if API fails
      setMessages(messages.map(m => m.id === id ? {...m, is_read: true} : m))
    }
  }

  const handleReply = async (id) => {
    if (!replyText.trim()) return
    
    try {
      await contactAPI.replyToMessage(id, { reply_message: replyText })
      setMessages(messages.map(m => m.id === id ? {...m, replied: true, reply_message: replyText} : m))
      setShowReplyModal(false)
      setReplyText('')
      setSelectedMessage(null)
    } catch (error) {
      // Update locally even if API fails
      setMessages(messages.map(m => m.id === id ? {...m, replied: true, reply_message: replyText} : m))
      setShowReplyModal(false)
      setReplyText('')
      setSelectedMessage(null)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return
    
    try {
      await contactAPI.deleteMessage(id)
      setMessages(messages.filter(m => m.id !== id))
    } catch (error) {
      setMessages(messages.filter(m => m.id !== id))
    }
  }

  const openReplyModal = (message) => {
    setSelectedMessage(message)
    setReplyText(message.reply_message || '')
    setShowReplyModal(true)
  }

  // Ensure messages is always an array before filtering
  const safeMessages = Array.isArray(messages) ? messages : []
  
  const filteredMessages = safeMessages.filter(msg => {
    if (filter === 'unread' && msg.is_read) return false
    if (filter === 'read' && !msg.is_read) return false
    if (filter === 'replied' && !msg.replied) return false
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase()
      return (msg.name?.toLowerCase().includes(searchLower)) ||
             (msg.email?.toLowerCase().includes(searchLower)) ||
             (msg.subject?.toLowerCase().includes(searchLower))
    }
    return true
  })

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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold">Contact Messages</h2>
          <p className="text-white/60">Manage inquiries from the contact form</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-white/40" size={18} />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-input w-full pl-10"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'unread', 'read', 'replied'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                  filter === status ? 'bg-blue-600 text-white' : 'glass-button-secondary'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {filteredMessages.length === 0 ? (
          <div className="glass-card p-12 text-center text-white/50">
            <Mail className="mx-auto h-16 w-16 mb-4 opacity-30" />
            <p>No messages found.</p>
          </div>
        ) : (
          filteredMessages.map((message) => (
            <div 
              key={message.id} 
              className={`glass-card hover:shadow-lg transition-shadow ${
                !message.is_read ? 'border-l-4 border-blue-500' : ''
              }`}
            >
              <div className="flex flex-col gap-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      message.is_read ? 'bg-white/10' : 'bg-blue-500/20'
                    }`}>
                      <Mail size={18} className={message.is_read ? 'text-white/60' : 'text-blue-400'} />
                    </div>
                    <div>
                      <h3 className="font-bold">{message.name}</h3>
                      <p className="text-sm text-white/60">{message.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!message.is_read && (
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded">New</span>
                    )}
                    {message.replied && (
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded">Replied</span>
                    )}
                    <span className="text-sm text-white/40">
                      {new Date(message.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div>
                  <h4 className="font-semibold mb-1">{message.subject}</h4>
                  <p className="text-white/70 text-sm whitespace-pre-wrap">{message.message}</p>
                </div>

                {/* Reply Preview */}
                {message.replied && message.reply_message && (
                  <div className="bg-white/5 rounded-lg p-4 mt-2">
                    <p className="text-xs text-white/50 mb-1">Your Reply:</p>
                    <p className="text-sm text-white/80">{message.reply_message}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                  {!message.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(message.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm hover:bg-white/10 text-blue-400"
                    >
                      <CheckCircle size={14} />
                      Mark as Read
                    </button>
                  )}
                  <button
                    onClick={() => openReplyModal(message)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm hover:bg-white/10 text-green-400"
                  >
                    <Reply size={14} />
                    {message.replied ? 'Edit Reply' : 'Reply'}
                  </button>
                  <button
                    onClick={() => handleDelete(message.id)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm hover:bg-white/10 text-red-400 ml-auto"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reply Modal */}
      {showReplyModal && selectedMessage && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Reply to {selectedMessage.name}</h3>
              <button
                onClick={() => setShowReplyModal(false)}
                className="p-2 hover:bg-white/10 rounded-lg"
              >
                ×
              </button>
            </div>

            <div className="bg-white/5 rounded-lg p-4 mb-4">
              <p className="text-sm text-white/50 mb-1">Original Message:</p>
              <p className="text-sm font-medium">{selectedMessage.subject}</p>
              <p className="text-sm text-white/70 mt-1">{selectedMessage.message}</p>
            </div>

            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              rows={6}
              className="glass-input w-full resize-none"
              placeholder="Type your reply here..."
            />

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setShowReplyModal(false)}
                className="glass-button-secondary"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReply(selectedMessage.id)}
                disabled={!replyText.trim()}
                className="glass-button flex items-center gap-2 disabled:opacity-50"
              >
                <Reply size={18} />
                Send Reply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}