import { useState, useRef } from 'react'
import { Download, FileText, BarChart3, Upload, FileSpreadsheet, FileUp } from 'lucide-react'
import { reportAPI } from '../../api/axios'

export const Reports = () => {
  const [generating, setGenerating] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState(null)
  const fileInputRef = useRef(null)

  const handleDownload = async (type, format) => {
    setGenerating(`${type}-${format}`)
    try {
      const response = format === 'pdf' 
        ? await reportAPI.downloadPDF(type)
        : await reportAPI.downloadExcel(type)
      
      const blob = new Blob([response.data], { 
        type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${type}_report_${new Date().toISOString().split('T')[0]}.${format}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      alert('Failed to download report')
    } finally {
      setGenerating(null)
    }
  }

  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setUploading(true)
    setUploadResult(null)

    try {
      const response = await reportAPI.uploadBatch(file)
      setUploadResult({
        success: true,
        message: `Upload complete: ${response.data.results.success.length} items added, ${response.data.results.errors.length} errors`
      })
    } catch (error) {
      setUploadResult({
        success: false,
        message: error.response?.data?.message || 'Upload failed'
      })
    } finally {
      setUploading(false)
      event.target.value = null
    }
  }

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
  ]

  return (
    <div className="page-container space-y-6">
      {/* Upload Section */}
      <div className="glass-card">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <FileUp className="text-purple-400" />
          Batch Upload
        </h3>
        <p className="text-white/60 mb-4">Upload Excel or CSV files to bulk import inventory items</p>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".xlsx,.xls,.csv"
          className="hidden"
        />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="glass-button-secondary flex items-center gap-2 w-full justify-center py-4 border-dashed border-2"
        >
          {uploading ? (
            <span className="animate-spin">⌛</span>
          ) : (
            <>
              <Upload size={20} />
              Click to Upload File
            </>
          )}
        </button>

        {uploadResult && (
          <div className={`mt-4 p-4 rounded-lg ${
            uploadResult.success ? 'bg-green-500/20 text-green-200' : 'bg-red-500/20 text-red-200'
          }`}>
            {uploadResult.message}
          </div>
        )}
      </div>

      {/* Download Reports */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => (
          <div key={report.id} className="glass-card hover:scale-105 transition-transform duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${report.color} flex items-center justify-center shadow-lg`}>
                <report.icon size={28} className="text-white" />
              </div>
            </div>
            
            <h3 className="text-xl font-semibold mb-2">{report.title}</h3>
            <p className="text-white/60 mb-6">{report.description}</p>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleDownload(report.id, 'pdf')}
                disabled={generating === `${report.id}-pdf`}
                className="glass-button-secondary flex items-center justify-center gap-2 py-3"
              >
                {generating === `${report.id}-pdf` ? (
                  <span className="animate-spin">⌛</span>
                ) : (
                  <>
                    <FileText size={16} />
                    PDF
                  </>
                )}
              </button>
              <button
                onClick={() => handleDownload(report.id, 'excel')}
                disabled={generating === `${report.id}-excel`}
                className="glass-button-secondary flex items-center justify-center gap-2 py-3"
              >
                {generating === `${report.id}-excel` ? (
                  <span className="animate-spin">⌛</span>
                ) : (
                  <>
                    <FileSpreadsheet size={16} />
                    Excel
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Template Download */}
      <div className="glass-card">
        <h3 className="text-xl font-bold mb-4">Import Template</h3>
        <p className="text-white/60 mb-4">Download a sample template for batch inventory upload</p>
        <button
          onClick={() => {
            const csv = 'Name,SKU,Quantity,Unit Price,Location\nExample Item,SKU-001,100,29.99,Warehouse A\n'
            const blob = new Blob([csv], { type: 'text/csv' })
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = 'inventory_template.csv'
            link.click()
          }}
          className="glass-button-secondary flex items-center gap-2"
        >
          <Download size={16} />
          Download CSV Template
        </button>
      </div>
    </div>
  )
}