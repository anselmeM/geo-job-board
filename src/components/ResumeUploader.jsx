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
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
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
              <p className="text-gray-600">Uploading...</p>
            </>
          ) : (
            <>
              <Upload className="w-10 h-10 text-gray-400 mb-3" />
              <p className="text-gray-600 font-medium">Upload Resume</p>
              <p className="text-sm text-gray-500 mt-1">PDF, DOC, DOCX up to 5MB</p>
            </>
          )}
        </div>
      </label>

      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
    </div>
  )
}

export function ResumeCard({ resume, onDelete, onSetPrimary, showPrimary = true }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary-600" />
        </div>
        <div>
          <p className="font-medium text-gray-900">{resume.filename}</p>
          <p className="text-sm text-gray-500">Uploaded {formatPostedDate(resume.created_at)}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {showPrimary && (
          <>
            {resume.is_primary ? (
              <span className="flex items-center gap-1 text-sm text-green-600">
                <Check className="w-4 h-4" />
                Primary
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onSetPrimary?.(resume.id)}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600"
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
          className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
