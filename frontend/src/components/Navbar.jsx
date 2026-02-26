import { Bell, Search, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export const Navbar = ({ title }) => {
  const { user } = useAuth()

  return (
    <header className="glass-dark border-b border-white/10 px-6 py-4 sticky top-0 z-30">
      <div className="flex items-center justify-between">
        <div className="lg:hidden w-10" /> {/* Spacer for mobile menu button */}
        
        <h2 className="text-xl font-semibold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
          {title}
        </h2>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 glass-input py-1.5 px-3">
            <Search size={16} className="text-white/50" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none outline-none text-sm w-48 placeholder-white/40"
            />
          </div>

          <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          </button>

          <div className="flex items-center gap-3 pl-4 border-l border-white/10">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <User size={18} />
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium">{user?.username}</p>
              <p className="text-xs text-white/60">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}