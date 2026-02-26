import { Loader2 } from 'lucide-react'

export const Loader = ({ fullScreen = false, size = 24, className = '' }) => {
  const wrapperClasses = fullScreen
    ? 'fixed inset-0 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm z-50'
    : 'flex items-center justify-center'

  return (
    <div className={wrapperClasses}>
      <Loader2 
        size={size} 
        className={`animate-spin text-blue-400 ${className}`} 
      />
    </div>
  )
}

export const PageLoader = () => (
  <div className="flex items-center justify-center h-64">
    <Loader size={40} />
  </div>
)