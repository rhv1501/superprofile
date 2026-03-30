'use client'

import { useState } from 'react'
import { Upload, X, CheckCircle, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface FileUploadProps {
  label: string
  name: string
  defaultValue?: string
  accept?: string
}

export function FileUpload({ label, name, defaultValue = '', accept = '*' }: FileUploadProps) {
  const [url, setUrl] = useState(defaultValue)
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setUrl(data.url)
      toast.success('Uploaded successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-400 ml-1">{label}</label>
      <div className="relative group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 p-6 hover:border-slate-700 transition-all">
        {url ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <span className="text-sm text-slate-300 truncate max-w-[200px]">{url}</span>
            </div>
            <button 
              type="button" 
              onClick={() => setUrl('')}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-4">
            <div className="w-12 h-12 rounded-full bg-slate-800/50 flex items-center justify-center text-slate-400 group-hover:text-violet-400 group-hover:rotate-12 transition-all">
              {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-slate-300">Click to upload</p>
              <p className="text-xs text-slate-500">Selected file will be stored securely</p>
            </div>
            <input 
              type="file"
              accept={accept}
              onChange={handleUpload}
              disabled={uploading}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>
        )}
        <input type="hidden" name={name} value={url} />
      </div>
    </div>
  )
}
