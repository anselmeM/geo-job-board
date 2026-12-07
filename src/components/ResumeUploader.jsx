import { useState, useRef } from 'react'
import resumeService from '../services/resumeService'
import { formatPostedDate } from '../utils/format'
import { Upload, FileText, Trash2, Star, Loader, Check } from 'lucide-react'

export default function ResumeUploader({ candidateId, onUploadComplete }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  async function handleFileChange(e) {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    setError('')

    try {
      const resume = await resumeService.uploadResume(file, candidateId)
      if (onUploadComplete) {
        onUploadComplete(resume)
      }
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (err) {
      setError(err.message || 'Failed to upload resume')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="border-2 border-dashed border-secondary-300 rounded-2xl p-6 text-center transition-colors hover:border-primary-400">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={handleFileChange}
        className="hidden"
        id="resume-upload"
      />

      <label htmlFor="resume-upload" className="cursor-pointer">
        <div className="flex flex-col items-center">
          {uploading ? (
            <>
              <Loader className="w-10 h-10 text-primary-600 animate-spin mb-3" />
              <p className="text-secondary-600">Uploading...</p>
            </>
          ) : (
            <>
              <Upload className="w-10 h-10 text-secondary-400 mb-3" />
              <p className="text-secondary-900 font-medium">Upload Resume</p>
              <p className="text-sm text-secondary-500 mt-1">PDF, DOC, DOCX up to 5MB</p>
            </>
          )}
        </div>
      </label>

      {error && <p className="text-primary-700 text-sm mt-3">{error}</p>}
    </div>
  )
}

export function ResumeCard({ resume, onDelete, onSetPrimary, showPrimary = true }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-secondary-50 rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary-600" />
        </div>
        <div>
          <p className="font-medium text-secondary-900">{resume.filename}</p>
          <p className="text-sm text-secondary-500">
            Uploaded {formatPostedDate(resume.created_at)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {showPrimary && (
          <>
            {resume.is_primary ? (
              <span className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-wide text-emerald-700">
                <Check className="w-4 h-4" />
                Primary
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onSetPrimary?.(resume.id)}
                className="flex items-center gap-1 text-sm text-secondary-500 hover:text-primary-700"
              >
                <Star className="w-4 h-4" />
                Set as primary
              </button>
            )}
          </>
        )}

        <button
          type="button"
          onClick={() => onDelete?.(resume.id)}
          aria-label={`Delete ${resume.filename}`}
          className="p-2 text-secondary-400 hover:text-primary-700 rounded-lg hover:bg-primary-50"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
