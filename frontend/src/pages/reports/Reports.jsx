import { useState } from 'react'
import { Download, FileText, BarChart3, Calendar } from 'lucide-react'
import { reportAPI } from '../../api/axios'

export const Reports = () => {
  const [generating, setGenerating] = useState(null)

  const reports = [
    {
      id: 'inventory',
      title: 'Inventory Report',
      description: 'Complete inventory valuation and stock levels',
      icon: BarChart3,
      color: 'from-blue-400 to-blue-600',
    },
    {
      id: 'transactions',
      title: 'Transaction Report',
      description: 'All stock movements and transactions',
      icon: FileText,
      color: 'from-green-400 to-green-600',
    },
    {
      id: 'valuation',
      title: 'Valuation Report',
      description: 'Financial valuation of current stock',
      icon: BarChart3,
      color: 'from-purple-400 to-purple-600',
    },
    {
      id: 'movement',
      title: 'Stock Movement',
      description: 'Detailed stock in/out analysis',
      icon: Calendar,
      color: 'from-orange-400 to-orange-600',
    },
  ]

  const generateReport = async (reportId) => {
    setGenerating(reportId)
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // In real implementation, this would download a PDF or CSV
      const element = document.createElement('a')
      element.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(`Report: ${reportId}\nGenerated: ${new Date().toLocaleString()}`)
      element.download = `${reportId}_report_${new Date().toISOString().split('T')[0]}.txt`
      element.click()
    } catch (error) {
      alert('Failed to generate report')
    } finally {
      setGenerating(null)
    }
  }

  return (
    <div className="page-container">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => (
          <div key={report.id} className="glass-card hover:scale-105 transition-transform duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${report.color} flex items-center justify-center shadow-lg`}>
                <report.icon size={28} className="text-white" />
              </div>
              <button
                onClick={() => generateReport(report.id)}
                disabled={generating === report.id}
                className="glass-button-secondary p-2"
              >
                {generating === report.id ? (
                  <span className="animate-spin">⌛</span>
                ) : (
                  <Download size={18} />
                )}
              </button>
            </div>
            
            <h3 className="text-xl font-semibold mb-2">{report.title}</h3>
            <p className="text-white/60 mb-4">{report.description}</p>
            
            <div className="flex items-center gap-4 text-sm text-white/50">
              <span className="flex items-center gap-1">
                <Calendar size={14} />
                Last generated: Never
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card mt-6">
        <h3 className="text-xl font-semibold mb-4">Scheduled Reports</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-lg bg-glass-100 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <FileText size={18} className="text-blue-400" />
              </div>
              <div>
                <p className="font-medium">Weekly Inventory Summary</p>
                <p className="text-sm text-white/60">Every Monday at 9:00 AM</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm">Active</span>
          </div>
          
          <div className="flex items-center justify-between p-4 rounded-lg bg-glass-100 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <BarChart3 size={18} className="text-purple-400" />
              </div>
              <div>
                <p className="font-medium">Monthly Valuation Report</p>
                <p className="text-sm text-white/60">1st of every month</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm">Active</span>
          </div>
        </div>
      </div>
    </div>
  )
}