import { useEffect, useState } from 'react'
import { Check, Loader, Upload, X } from 'lucide-react'

export function ResumeUploadModal({ isOpen, onClose }) {
  const [state, setState] = useState('idle')
  const [progress, setProgress] = useState(0)
  const [file, setFile] = useState(null)

  const handleFileSelect = (e) => {
    const selected = e.target.files?.[0]
    if (selected) {
      setFile(selected)
      simulateUpload()
    }
  }

  const simulateUpload = () => {
    setState('uploading')
    setProgress(0)

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval)
          setState('parsing')
          setTimeout(() => setState('success'), 2000)
          return 100
        }
        return p + 10
      })
    }, 200)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end">
      <div className="w-full bg-zinc-900 rounded-t-3xl p-6 animate-slide-up">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-white font-semibold">Upload Resume</h3>
          <button onClick={onClose} aria-label="Close" className="text-zinc-500 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {state === 'idle' && (
          <label className="border-2 border-dashed border-zinc-700 rounded-2xl p-8 flex flex-col items-center cursor-pointer hover:border-emerald-500 transition-colors">
            <Upload className="w-12 h-12 text-zinc-500 mb-4" />
            <p className="text-white font-medium mb-1">Tap to upload</p>
            <p className="text-zinc-500 text-sm">PDF or DOCX up to 5MB</p>
            <input type="file" onChange={handleFileSelect} className="hidden" accept=".pdf,.docx" />
          </label>
        )}

        {state === 'uploading' && (
          <div className="py-8">
            <div className="flex items-center gap-3 mb-4">
              <Upload className="w-6 h-6 text-emerald-500" />
              <span className="text-white">Uploading {file?.name}</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-zinc-500 text-sm mt-2">{progress}% complete</p>
          </div>
        )}

        {state === 'parsing' && (
          <div className="py-8 flex flex-col items-center">
            <Loader className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
            <p className="text-white font-medium mb-1">Parsing resume...</p>
            <p className="text-zinc-500 text-sm">Extracting skills and experience</p>
          </div>
        )}

        {state === 'success' && (
          <div className="py-8 flex flex-col items-center">
            <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mb-4">
              <Check className="w-8 h-8 text-white" />
            </div>
            <p className="text-white font-medium mb-1">Resume uploaded!</p>
            <p className="text-zinc-500 text-sm mb-4">
              Skills extracted: React, Node.js, TypeScript
            </p>
            <button
              onClick={onClose}
              className="w-full py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function InterviewPreFlightModal({ isOpen, onClose, interview }) {
  const [countdown, setCountdown] = useState(3600)
  const [checklist, setChecklist] = useState([
    { id: 1, label: 'Camera working', checked: false },
    { id: 2, label: 'Microphone tested', checked: false },
    { id: 3, label: 'Stable internet', checked: false },
    { id: 4, label: 'Quiet environment', checked: false },
  ])

  useEffect(() => {
    if (!isOpen) return
    const interval = setInterval(() => {
      setCountdown((c) => (c > 0 ? c - 1 : 0))
    }, 1000)
    return () => clearInterval(interval)
  }, [isOpen])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const toggleCheck = (id) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)),
    )
  }

  if (!isOpen) return null
  const allChecked = checklist.every((c) => c.checked)

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 rounded-3xl overflow-hidden">
        <div className="bg-emerald-500/20 p-6 text-center">
          <h2 className="text-white text-xl font-bold mb-2">Interview Starting Soon</h2>
          <p className="text-emerald-400 text-sm">{interview?.company}</p>
        </div>

        <div className="p-6 text-center border-b border-zinc-800">
          <p className="text-zinc-500 text-sm mb-2">Time until interview</p>
          <p className="text-5xl font-bold text-white tracking-wider">{formatTime(countdown)}</p>
        </div>

        <div className="p-6">
          <h3 className="text-white font-semibold mb-4">Pre-flight Checklist</h3>
          <div className="space-y-3">
            {checklist.map((item) => (
              <button
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className="w-full flex items-center gap-3 p-3 bg-zinc-800/50 rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    item.checked ? 'bg-emerald-500' : 'border-2 border-zinc-600'
                  }`}
                >
                  {item.checked && <Check className="w-4 h-4 text-white" />}
                </div>
                <span className="text-white">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-zinc-800 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-zinc-800 text-white font-semibold rounded-xl hover:bg-zinc-700"
          >
            Cancel
          </button>
          <button
            disabled={!allChecked}
            className="flex-1 py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Join Interview
          </button>
        </div>
      </div>
    </div>
  )
}

export function SettingsModal({ isOpen, onClose, settings, onUpdate }) {
  const [localSettings, setLocalSettings] = useState({
    commute: settings?.commute || 30,
    notifications: settings?.notifications ?? true,
    emailAlerts: settings?.emailAlerts ?? true,
    location: settings?.location ?? true,
    darkMode: true,
  })

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end">
      <div className="w-full bg-zinc-900 rounded-t-3xl p-6 animate-slide-up max-h-[85%] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-white font-semibold">Preferences</h3>
          <button onClick={onClose} aria-label="Close" className="text-zinc-500 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-white font-medium">Max commute time</span>
            <span className="text-emerald-500 font-semibold">{localSettings.commute} min</span>
          </div>
          <input
            type="range"
            min="0"
            max="120"
            value={localSettings.commute}
            onChange={(e) => setLocalSettings((s) => ({ ...s, commute: Number(e.target.value) }))}
            className="w-full h-2 bg-zinc-800 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-emerald-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
          />
        </div>

        <div className="space-y-3">
          {[
            { key: 'notifications', label: 'Push notifications' },
            { key: 'emailAlerts', label: 'Email alerts' },
            { key: 'location', label: 'Location services' },
          ].map(({ key, label }) => (
            <div
              key={key}
              className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-xl"
            >
              <span className="text-white">{label}</span>
              <button
                onClick={() => setLocalSettings((s) => ({ ...s, [key]: !s[key] }))}
                className={`w-12 h-6 rounded-full transition-colors ${localSettings[key] ? 'bg-emerald-500' : 'bg-zinc-700'}`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full transition-transform ${localSettings[key] ? 'translate-x-6' : 'translate-x-0.5'}`}
                />
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            onUpdate?.(localSettings)
            onClose()
          }}
          className="w-full mt-6 py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-colors"
        >
          Save Preferences
        </button>
      </div>
    </div>
  )
}
