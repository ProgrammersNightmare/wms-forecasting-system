import { useState, useEffect } from 'react'
import { Send, Search, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { conversationAPI } from '../../api/axios'

export const Conversations = () => {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [activeChat, setActiveChat] = useState(null)
  const [loading, setLoading] = useState(false)
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  // Fetch all users on component mount
  useEffect(() => {
    fetchUsers()
  }, [])

  // Fetch messages when active chat changes
  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat.id)
    } else {
      setMessages([]) // Clear messages when no chat selected
    }
  }, [activeChat])

  const fetchUsers = async () => {
    try {
      setUsersLoading(true)
      const response = await conversationAPI.getUsers()
      setUsers(response.data || [])
    } catch (error) {
      console.error('Failed to fetch users:', error)
    } finally {
      setUsersLoading(false)
    }
  }

  const fetchMessages = async (userId) => {
    try {
      setLoading(true)
      // Fetch private messages between current user and selected user
      const response = await conversationAPI.getConversations({
        room: 'private',
        page: 1,
        limit: 100
      })
      
      // Filter messages to only show conversation between these two users
      const allMessages = response.data?.messages || []
      const filteredMessages = allMessages.filter(msg => {
        // Private messages between current user and selected user
        const isBetweenUsers = (
          (msg.sender_id === user?.id && msg.receiver_id === userId) ||
          (msg.sender_id === userId && msg.receiver_id === user?.id)
        )
        return isBetweenUsers
      })
      
      setMessages(filteredMessages)
    } catch (error) {
      console.error('Failed to fetch messages:', error)
      setMessages([])
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !activeChat) return
    
    try {
      const response = await conversationAPI.sendMessage({
        message: newMessage,
        receiver_id: activeChat.id,
        room: 'private',
        message_type: 'text'
      })
      
      // Add message to current conversation only
      setMessages(prev => [...prev, response.data])
      setNewMessage('')
    } catch (error) {
      console.error('Failed to send message:', error)
      alert('Failed to send message')
    }
  }

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (usersLoading) {
    return (
      <div className="page-container h-[calc(100vh-120px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="page-container h-[calc(100vh-120px)]">
      <div className="glass-card h-full flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 border-r border-white/10 flex flex-col">
          <div className="p-4 border-b border-white/10">
            <h2 className="text-xl font-bold">Messages</h2>
            <div className="relative mt-3">
              <Search className="absolute left-3 top-2.5 text-white/40" size={16} />
              <input 
                type="text" 
                placeholder="Search users..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="glass-input w-full pl-9 text-sm"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {filteredUsers.length === 0 ? (
              <div className="p-4 text-center text-white/40">
                <p>No users found</p>
              </div>
            ) : (
              filteredUsers.map((chatUser) => (
                <button
                  key={chatUser.id}
                  onClick={() => setActiveChat(chatUser)}
                  className={`w-full p-4 flex items-center gap-3 hover:bg-white/5 transition-colors border-b border-white/5 ${
                    activeChat?.id === chatUser.id ? 'bg-white/10' : ''
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-lg font-bold">
                    {chatUser.username[0]?.toUpperCase()}
                  </div>
                  <div className="text-left flex-1">
                    <h4 className="font-semibold">{chatUser.username}</h4>
                    <p className="text-sm text-white/60">{chatUser.role} {chatUser.department && `• ${chatUser.department}`}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {activeChat ? (
            <>
              <div className="p-4 border-b border-white/10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold">
                  {activeChat.username[0]?.toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold">{activeChat.username}</h3>
                  <p className="text-xs text-white/60">{activeChat.role} {activeChat.department && `• ${activeChat.department}`}</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-white/40">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                        msg.sender_id === user?.id 
                          ? 'bg-blue-600 text-white rounded-br-none' 
                          : 'bg-white/10 text-white rounded-bl-none'
                      }`}>
                        <p>{msg.message}</p>
                        <span className="text-xs opacity-60 mt-1 block">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 glass-input"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="p-3 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-white/40">
              <div className="text-center">
                <User size={48} className="mx-auto mb-4 opacity-30" />
                <p>Select a conversation to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}