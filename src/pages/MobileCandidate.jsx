import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import { 
  MapPin, Search, Heart, MessageCircle, User, Settings, LogOut,
  Briefcase, DollarSign, Clock, ChevronRight, X, Check, Upload,
  Phone, Shield, Bell, Map, Send, Paperclip, Smile, MoreVertical,
  ArrowLeft, ArrowRight, ChevronDown, Loader, Building2
} from 'lucide-react'

// ============================================================================
// ONBOARDING FLOW COMPONENT
// ============================================================================
export function OnboardingFlow({ isOpen, onComplete }) {
  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [permissions, setPermissions] = useState({
    location: false,
    notifications: false
  })

  if (!isOpen) return null

  const handlePhoneSubmit = (e) => {
    e.preventDefault()
    setOtpSent(true)
    setStep(2)
  }

  const handleOtpSubmit = (e) => {
    e.preventDefault()
    if (otp.length === 6) {
      setStep(3)
    }
  }

  const handlePermissionToggle = (key) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleComplete = () => {
    onComplete?.()
  }

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/95 backdrop-blur-sm flex flex-col">
      {/* Progress indicator */}
      <div className="flex items-center justify-center gap-2 p-6">
        {[1, 2, 3].map((s) => (
          <div 
            key={s} 
            className={`h-1.5 rounded-full transition-all duration-300 ${
              s <= step ? 'w-8 bg-emerald-500' : 'w-4 bg-zinc-700'
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {step === 1 && (
          <div className="w-full max-w-sm">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Phone className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">Enter your phone</h2>
            <p className="text-zinc-400 text-center mb-8">We'll send you a verification code</p>
            
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-4 py-4 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-lg focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={phone.length < 10}
                className="w-full py-4 bg-emerald-500 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-600 transition-colors"
              >
                Send Code
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="w-full max-w-sm">
            <button onClick={() => setStep(1)} className="absolute top-6 left-6 text-zinc-400 hover:text-white">
              <ArrowLeft className="w-6 h-6" />
            </button>
            
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">Verify your number</h2>
            <p className="text-zinc-400 text-center mb-8">Enter the 6-digit code sent to {phone}</p>
            
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full px-4 py-4 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-lg text-center tracking-[0.5em] focus:border-emerald-500 focus:outline-none"
                maxLength={6}
              />
              <button
                type="submit"
                disabled={otp.length !== 6}
                className="w-full py-4 bg-emerald-500 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-600 transition-colors"
              >
                Verify
              </button>
            </form>
            
            <p className="text-zinc-500 text-center mt-4 text-sm">
              Didn't receive it? <button className="text-emerald-500">Resend</button>
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="w-full max-w-sm">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Bell className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">Enable notifications</h2>
            <p className="text-zinc-400 text-center mb-8">Stay updated on new jobs and messages</p>
            
            <div className="space-y-3">
              <button
                onClick={() => handlePermissionToggle('location')}
                className="w-full flex items-center justify-between p-4 bg-zinc-900 border border-zinc-700 rounded-xl hover:border-zinc-600 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Map className="w-5 h-5 text-zinc-400" />
                  <span className="text-white">Location access</span>
                </div>
                <div className={`w-10 h-6 rounded-full transition-colors ${permissions.location ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full mt-1 transition-transform ${permissions.location ? 'translate-x-5' : 'translate-x-1'}`} />
                </div>
              </button>
              
              <button
                onClick={() => handlePermissionToggle('notifications')}
                className="w-full flex items-center justify-between p-4 bg-zinc-900 border border-zinc-700 rounded-xl hover:border-zinc-600 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-zinc-400" />
                  <span className="text-white">Push notifications</span>
                </div>
                <div className={`w-10 h-6 rounded-full transition-colors ${permissions.notifications ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full mt-1 transition-transform ${permissions.notifications ? 'translate-x-5' : 'translate-x-1'}`} />
                </div>
              </button>
              
              <button
                onClick={handleComplete}
                className="w-full py-4 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-colors"
              >
                Get Started
              </button>
              
              <button
                onClick={handleComplete}
                className="w-full py-3 text-zinc-500 text-sm hover:text-zinc-300"
              >
                Skip for now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// BOTTOM DRAWER COMPONENT
// ============================================================================
export function BottomDrawer({ isOpen, onClose, children, title }) {
  const [state, setState] = useState('min') // min, mid, max
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const minHeight = 120
  const midHeight = '50%'
  const maxHeight = '85%'

  const getHeight = () => {
    if (state === 'min') return minHeight
    if (state === 'mid') return midHeight
    return maxHeight
  }

  const handleTouchStart = (e) => {
    setIsDragging(true)
    setStartY(e.touches[0].clientY)
  }

  const handleTouchMove = (e) => {
    if (!isDragging) return
    const deltaY = e.touches[0].clientY - startY
    setCurrentY(deltaY)
  }

  const handleTouchEnd = () => {
    if (currentY < -50) {
      setState(s => s === 'min' ? 'mid' : s === 'mid' ? 'max' : 'max')
    } else if (currentY > 50) {
      setState(s => s === 'max' ? 'mid' : s === 'mid' ? 'min' : 'min')
    }
    setCurrentY(0)
    setIsDragging(false)
  }

  const cycleState = () => {
    setState(s => s === 'min' ? 'mid' : s === 'mid' ? 'max' : 'min')
  }

  return (
    <div 
      className={`fixed bottom-0 left-0 right-0 bg-zinc-900 rounded-t-3xl transition-transform duration-300 ease-out z-40 ${
        isOpen ? 'translate-y-0' : 'translate-y-full'
      }`}
      style={{ height: getHeight() }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Drag handle */}
      <div 
        className="flex justify-center py-3 cursor-pointer"
        onClick={cycleState}
      >
        <div className="w-12 h-1.5 bg-zinc-700 rounded-full" />
      </div>
      
      {/* Header */}
      <div className="flex items-center justify-between px-4 pb-2">
        <h3 className="text-white font-semibold">{title}</h3>
        <span className="text-zinc-500 text-xs uppercase">{state}</span>
      </div>
      
      {/* Content */}
      <div className="px-4 overflow-y-auto" style={{ height: 'calc(100% - 60px)' }}>
        {children}
      </div>
    </div>
  )
}

// ============================================================================
// DISCOVERY MAP COMPONENT
// ============================================================================
export function DiscoveryMap({ onJobSelect }) {
  const [MapContainer, setMapContainer] = useState(null)
  const [jobs, setJobs] = useState([
    { id: 1, title: 'Frontend Developer', company: 'TechCorp', lat: 40.7128, lng: -74.006, salary: '$80k-120k' },
    { id: 2, title: 'UX Designer', company: 'DesignHub', lat: 40.7282, lng: -73.9942, salary: '$70k-100k' },
    { id: 3, title: 'Backend Engineer', company: 'DataSys', lat: 40.7589, lng: -73.9851, salary: '$90k-130k' },
    { id: 4, title: 'Product Manager', company: 'InnovateCo', lat: 40.7484, lng: -73.9857, salary: '$100k-150k' },
    { id: 5, title: 'DevOps Engineer', company: 'CloudTech', lat: 40.7061, lng: -74.0089, salary: '$95k-140k' },
  ])

  useEffect(() => {
    import('react-leaflet').then((mod) => {
      setMapContainer(() => mod.MapContainer)
    })
  }, [])

  if (!MapContainer) {
    return (
      <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
        <Loader className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    )
  }

  const { Map, TileLayer, Marker, Popup } = MapContainer

  return (
    <Map 
      center={[40.7128, -74.006]} 
      zoom={13} 
      className="w-full h-full"
      zoomControl={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      {jobs.map((job) => (
        <Marker key={job.id} position={[job.lat, job.lng]}>
          <Popup>
            <div className="text-center">
              <p className="font-semibold">{job.title}</p>
              <p className="text-sm text-gray-500">{job.company}</p>
              <p className="text-sm text-emerald-600">{job.salary}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </Map>
  )
}

// ============================================================================
// APPLICATION PIPELINE COMPONENT
// ============================================================================
export function ApplicationPipeline({ application }) {
  const stages = [
    { key: 'submitted', label: 'Submitted', icon: Send },
    { key: 'viewed', label: 'Viewed', icon: Eye },
    { key: 'interview', label: 'Interview', icon: MessageCircle },
    { key: 'hired', label: 'Hired', icon: Check },
  ]

  const currentStage = application?.status || 'submitted'
  const currentIndex = stages.findIndex(s => s.key === currentStage)

  return (
    <div className="bg-zinc-900 rounded-2xl p-4">
      <h3 className="text-white font-semibold mb-4">Application Status</h3>
      
      <div className="flex items-center justify-between relative">
        {/* Progress line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-zinc-800" />
        <div 
          className="absolute top-5 left-0 h-0.5 bg-emerald-500 transition-all duration-500"
          style={{ width: `${(currentIndex / (stages.length - 1)) * 100}%` }}
        />
        
        {/* Stages */}
        {stages.map((stage, index) => {
          const Icon = stage.icon
          const isActive = index <= currentIndex
          const isCurrent = index === currentIndex
          
          return (
            <div key={stage.key} className="flex flex-col items-center relative z-10">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isActive ? 'bg-emerald-500 text-white' : 'bg-zinc-800 text-zinc-500'
              } ${isCurrent ? 'ring-4 ring-emerald-500/30' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-xs mt-2 ${isActive ? 'text-white' : 'text-zinc-500'}`}>
                {stage.label}
              </span>
            </div>
          )
        })}
      </div>
      
      {/* Timeline events */}
      {application?.timeline && (
        <div className="mt-6 pt-4 border-t border-zinc-800">
          {application.timeline.map((event, i) => (
            <div key={i} className="flex items-start gap-3 mb-3">
              <div className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5" />
              <div>
                <p className="text-white text-sm">{event.label}</p>
                <p className="text-zinc-500 text-xs">{event.date}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Helper component for viewed stage
function Eye({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

// ============================================================================
// CHAT INTERFACE COMPONENT
// ============================================================================
export function ChatInterface({ messages, onSendMessage, recipient }) {
  const [input, setInput] = useState('')
  const messagesEndRef = useCallback((node) => {
    if (node) node.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage?.(input)
      setInput('')
    }
  }

  return (
    <div className="flex flex-col h-full bg-zinc-900 rounded-2xl overflow-hidden">
      {/* Chat header */}
      <div className="flex items-center gap-3 p-4 border-b border-zinc-800">
        <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center">
          <Building2 className="w-5 h-5 text-emerald-500" />
        </div>
        <div>
          <p className="text-white font-medium">{recipient?.name || 'Employer'}</p>
          <p className="text-zinc-500 text-xs">{recipient?.company || 'Company'}</p>
        </div>
        <button className="ml-auto text-zinc-500 hover:text-white">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages?.map((msg, i) => (
          <div key={i} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[75%] px-4 py-2 rounded-2xl ${
              msg.isMe 
                ? 'bg-emerald-500 text-white rounded-br-sm' 
                : 'bg-zinc-800 text-white rounded-bl-sm'
            }`}>
              <p className="text-sm">{msg.text}</p>
              <p className={`text-xs mt-1 ${msg.isMe ? 'text-emerald-200' : 'text-zinc-500'}`}>
                {msg.time}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-zinc-800">
        <div className="flex items-center gap-2">
          <button className="text-zinc-500 hover:text-white">
            <Paperclip className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            className="flex-1 bg-zinc-800 border-none rounded-full px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button className="text-zinc-500 hover:text-white">
            <Smile className="w-5 h-5" />
          </button>
          <button 
            onClick={handleSend}
            className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center hover:bg-emerald-600 transition-colors"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// INBOX COMPONENT
// ============================================================================
export function Inbox({ conversations, onSelectConversation }) {
  return (
    <div className="space-y-2">
      <h3 className="text-white font-semibold mb-4">Messages</h3>
      {conversations?.map((conv) => (
        <button
          key={conv.id}
          onClick={() => onSelectConversation?.(conv)}
          className="w-full flex items-center gap-3 p-3 bg-zinc-800/50 rounded-xl hover:bg-zinc-800 transition-colors text-left"
        >
          <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6 text-emerald-500" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-white font-medium truncate">{conv.name}</p>
              <span className="text-zinc-500 text-xs">{conv.time}</span>
            </div>
            <p className="text-zinc-500 text-sm truncate">{conv.lastMessage}</p>
          </div>
          {conv.unread > 0 && (
            <span className="w-5 h-5 bg-emerald-500 rounded-full text-xs text-white flex items-center justify-center">
              {conv.unread}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

// ============================================================================
// RESUME UPLOAD MODAL
// ============================================================================
export function ResumeUploadModal({ isOpen, onClose, onUpload }) {
  const [state, setState] = useState('idle') // idle, uploading, parsing, success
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
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval)
          setState('parsing')
          setTimeout(() => {
            setState('success')
          }, 2000)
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
          <button onClick={onClose} className="text-zinc-500 hover:text-white">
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
            <p className="text-zinc-500 text-sm mb-4">Skills extracted: React, Node.js, TypeScript</p>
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

// ============================================================================
// INTERVIEW PRE-FLIGHT MODAL
// ============================================================================
export function InterviewPreFlightModal({ isOpen, onClose, interview }) {
  const [countdown, setCountdown] = useState(3600) // 1 hour
  const [checklist, setChecklist] = useState([
    { id: 1, label: 'Camera working', checked: false },
    { id: 2, label: 'Microphone tested', checked: false },
    { id: 3, label: 'Stable internet', checked: false },
    { id: 4, label: 'Quiet environment', checked: false },
  ])

  useEffect(() => {
    if (!isOpen) return
    const interval = setInterval(() => {
      setCountdown(c => c > 0 ? c - 1 : 0)
    }, 1000)
    return () => clearInterval(interval)
  }, [isOpen])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const toggleCheck = (id) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ))
  }

  if (!isOpen) return null

  const allChecked = checklist.every(c => c.checked)

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="bg-emerald-500/20 p-6 text-center">
          <h2 className="text-white text-xl font-bold mb-2">Interview Starting Soon</h2>
          <p className="text-emerald-400 text-sm">{interview?.company}</p>
        </div>

        {/* Countdown */}
        <div className="p-6 text-center border-b border-zinc-800">
          <p className="text-zinc-500 text-sm mb-2">Time until interview</p>
          <p className="text-5xl font-bold text-white tracking-wider">{formatTime(countdown)}</p>
        </div>

        {/* Checklist */}
        <div className="p-6">
          <h3 className="text-white font-semibold mb-4">Pre-flight Checklist</h3>
          <div className="space-y-3">
            {checklist.map(item => (
              <button
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className="w-full flex items-center gap-3 p-3 bg-zinc-800/50 rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  item.checked ? 'bg-emerald-500' : 'border-2 border-zinc-600'
                }`}>
                  {item.checked && <Check className="w-4 h-4 text-white" />}
                </div>
                <span className="text-white">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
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

// ============================================================================
// SETTINGS MODAL
// ============================================================================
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
          <button onClick={onClose} className="text-zinc-500 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Commute slider */}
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
            onChange={(e) => setLocalSettings(s => ({ ...s, commute: Number(e.target.value) }))}
            className="w-full h-2 bg-zinc-800 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-emerald-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
          />
          <div className="flex justify-between text-zinc-500 text-xs mt-1">
            <span>0 min</span>
            <span>60 min</span>
            <span>120 min</span>
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-xl">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-zinc-400" />
              <span className="text-white">Push notifications</span>
            </div>
            <button
              onClick={() => setLocalSettings(s => ({ ...s, notifications: !s.notifications }))}
              className={`w-12 h-6 rounded-full transition-colors ${localSettings.notifications ? 'bg-emerald-500' : 'bg-zinc-700'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${localSettings.notifications ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-xl">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-zinc-400" />
              <span className="text-white">Email alerts</span>
            </div>
            <button
              onClick={() => setLocalSettings(s => ({ ...s, emailAlerts: !s.emailAlerts }))}
              className={`w-12 h-6 rounded-full transition-colors ${localSettings.emailAlerts ? 'bg-emerald-500' : 'bg-zinc-700'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${localSettings.emailAlerts ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-xl">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-zinc-400" />
              <span className="text-white">Location services</span>
            </div>
            <button
              onClick={() => setLocalSettings(s => ({ ...s, location: !s.location }))}
              className={`w-12 h-6 rounded-full transition-colors ${localSettings.location ? 'bg-emerald-500' : 'bg-zinc-700'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${localSettings.location ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>

        {/* Save button */}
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

// Helper component
function Mail({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  )
}

// ============================================================================
// TRUST BADGES COMPONENT
// ============================================================================
export function TrustBadges({ badges }) {
  const availableBadges = [
    { id: 'ironclad', label: 'Ironclad', icon: Shield, color: 'bg-blue-500' },
    { id: 'flash', label: 'Flash', icon: Zap, color: 'bg-yellow-500' },
  ]

  return (
    <div className="flex gap-2">
      {availableBadges.map(badge => {
        const Icon = badge.icon
        const isActive = badges?.includes(badge.id)
        
        return (
          <div 
            key={badge.id}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
              isActive ? badge.color + ' text-white' : 'bg-zinc-800 text-zinc-500'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {badge.label}
          </div>
        )
      })}
    </div>
  )
}

// Helper component
function Zap({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  )
}

// ============================================================================
// MAIN MOBILE CANDIDATE PAGE
// ============================================================================
export default function MobileCandidatePage() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  
  // State
  const [activeTab, setActiveTab] = useState('discover') // discover, applications, messages, profile
  const [showOnboarding, setShowOnboarding] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(true)
  const [selectedJob, setSelectedJob] = useState(null)
  const [showResumeModal, setShowResumeModal] = useState(false)
  const [showInterviewModal, setShowInterviewModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [activeChat, setActiveChat] = useState(null)
  
  // Mock data
  const [jobs] = useState([
    { id: 1, title: 'Senior React Developer', company: 'TechCorp Inc.', location: 'Manhattan, NY', salary: '$120k-150k', type: 'Full-time', posted: '2h ago' },
    { id: 2, title: 'UX Designer', company: 'DesignLab', location: 'Brooklyn, NY', salary: '$90k-120k', type: 'Full-time', posted: '5h ago' },
    { id: 3, title: 'Product Manager', company: 'StartupXYZ', location: 'Remote', salary: '$100k-130k', type: 'Full-time', posted: '1d ago' },
    { id: 4, title: 'Backend Engineer', company: 'DataSys', location: 'Jersey City, NJ', salary: '$110k-140k', type: 'Full-time', posted: '2d ago' },
  ])

  const [applications] = useState([
    { id: 1, job: jobs[0], status: 'interview', timeline: [
      { label: 'Application submitted', date: 'Mar 20, 2026' },
      { label: 'Application viewed', date: 'Mar 21, 2026' },
      { label: 'Interview scheduled', date: 'Mar 25, 2026' },
    ]},
    { id: 2, job: jobs[1], status: 'viewed', timeline: [
      { label: 'Application submitted', date: 'Mar 18, 2026' },
      { label: 'Application viewed', date: 'Mar 19, 2026' },
    ]},
    { id: 3, job: jobs[2], status: 'submitted', timeline: [
      { label: 'Application submitted', date: 'Mar 22, 2026' },
    ]},
  ])

  const [conversations] = useState([
    { id: 1, name: 'Sarah Chen', company: 'TechCorp Inc.', lastMessage: 'Thanks for applying! When are you available for a call?', time: '2h ago', unread: 2 },
    { id: 2, name: 'Mike Johnson', company: 'DesignLab', lastMessage: 'We loved your portfolio!', time: '1d ago', unread: 0 },
  ])

  const [messages] = useState([
    { text: 'Hi! Thanks for applying to our React position.', isMe: false, time: '10:30 AM' },
    { text: 'Thank you! I\'m very excited about the opportunity.', isMe: true, time: '10:32 AM' },
    { text: 'Your experience looks great. When are you available for a quick call?', isMe: false, time: '10:35 AM' },
    { text: 'I\'m free tomorrow afternoon. Does 2pm work?', isMe: true, time: '10:36 AM' },
    { text: 'Perfect! I\'ll send you a calendar invite. Thanks!', isMe: false, time: '10:38 AM' },
  ])

  const stats = {
    applications: 12,
    views: 48,
    interviews: 3,
    saved: 7,
  }

  // Handle tab rendering
  const renderContent = () => {
    switch (activeTab) {
      case 'discover':
        return (
          <div className="h-full flex flex-col">
            {/* Search bar */}
            <div className="p-4 bg-zinc-950">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search jobs, companies..."
                  className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Map */}
            <div className="flex-1 relative">
              <DiscoveryMap onJobSelect={setSelectedJob} />
              
              {/* Floating search button */}
              <button className="absolute top-4 right-4 w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-600 transition-colors z-[1000]">
                <Search className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>
        )

      case 'applications':
        return (
          <div className="p-4 space-y-4">
            <h2 className="text-xl font-bold text-white mb-4">My Applications</h2>
            
            {applications.map(app => (
              <div 
                key={app.id}
                className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-white font-semibold">{app.job.title}</h3>
                    <p className="text-zinc-500 text-sm">{app.job.company}</p>
                  </div>
                  <span className="px-2 py-1 bg-emerald-500/20 text-emerald-500 text-xs rounded-full capitalize">
                    {app.status}
                  </span>
                </div>
                
                <ApplicationPipeline application={app} />
                
                {app.status === 'interview' && (
                  <button
                    onClick={() => setShowInterviewModal(true)}
                    className="w-full mt-4 py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-colors"
                  >
                    Prepare for Interview
                  </button>
                )}
              </div>
            ))}
          </div>
        )

      case 'messages':
        if (activeChat) {
          return (
            <div className="h-full flex flex-col">
              <div className="flex items-center gap-3 p-4 border-b border-zinc-800">
                <button onClick={() => setActiveChat(null)} className="text-zinc-500 hover:text-white">
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-white font-medium">{activeChat.name}</p>
                  <p className="text-zinc-500 text-xs">{activeChat.company}</p>
                </div>
              </div>
              
              <div className="flex-1">
                <ChatInterface 
                  messages={messages}
                  onSendMessage={(msg) => console.log('Send:', msg)}
                  recipient={activeChat}
                />
              </div>
            </div>
          )
        }
        
        return (
          <div className="p-4">
            <Inbox 
              conversations={conversations}
              onSelectConversation={setActiveChat}
            />
          </div>
        )

      case 'profile':
        return (
          <div className="p-4 space-y-6">
            {/* Profile header */}
            <div className="text-center">
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white">{profile?.full_name || 'Candidate'}</h2>
              <p className="text-zinc-500">{user?.email}</p>
              
              <TrustBadges badges={['ironclad']} />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-2">
              <div className="bg-zinc-900 rounded-xl p-3 text-center">
                <p className="text-xl font-bold text-emerald-500">{stats.applications}</p>
                <p className="text-zinc-500 text-xs">Applied</p>
              </div>
              <div className="bg-zinc-900 rounded-xl p-3 text-center">
                <p className="text-xl font-bold text-emerald-500">{stats.views}</p>
                <p className="text-zinc-500 text-xs">Views</p>
              </div>
              <div className="bg-zinc-900 rounded-xl p-3 text-center">
                <p className="text-xl font-bold text-emerald-500">{stats.interviews}</p>
                <p className="text-zinc-500 text-xs">Interviews</p>
              </div>
              <div className="bg-zinc-900 rounded-xl p-3 text-center">
                <p className="text-xl font-bold text-emerald-500">{stats.saved}</p>
                <p className="text-zinc-500 text-xs">Saved</p>
              </div>
            </div>

            {/* Resume section */}
            <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
              <h3 className="text-white font-semibold mb-3">Resume</h3>
              <button
                onClick={() => setShowResumeModal(true)}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-zinc-700 rounded-xl text-zinc-400 hover:border-emerald-500 hover:text-emerald-500 transition-colors"
              >
                <Upload className="w-5 h-5" />
                Upload Resume
              </button>
              
              <div className="mt-4 flex flex-wrap gap-2">
                {['React', 'Node.js', 'TypeScript', 'Python', 'SQL'].map(skill => (
                  <span key={skill} className="px-3 py-1 bg-zinc-800 text-zinc-400 text-sm rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Settings */}
            <div className="space-y-2">
              <button
                onClick={() => setShowSettingsModal(true)}
                className="w-full flex items-center gap-3 p-4 bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <Settings className="w-5 h-5 text-zinc-400" />
                <span className="text-white">Preferences</span>
                <ChevronRight className="w-5 h-5 text-zinc-500 ml-auto" />
              </button>
              
              <button
                onClick={() => signOut()}
                className="w-full flex items-center gap-3 p-4 bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <LogOut className="w-5 h-5 text-red-400" />
                <span className="text-red-400">Sign Out</span>
              </button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-zinc-950 flex flex-col overflow-hidden">
      {/* Onboarding overlay */}
      <OnboardingFlow 
        isOpen={showOnboarding} 
        onComplete={() => setShowOnboarding(false)} 
      />

      {/* Main content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h1 className="text-xl font-bold text-white">GeoJobs</h1>
          <button 
            onClick={() => setShowSettingsModal(true)}
            className="w-10 h-10 bg-zinc-900 rounded-full flex items-center justify-center"
          >
            <Settings className="w-5 h-5 text-zinc-400" />
          </button>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto">
          {renderContent()}
        </div>

        {/* Bottom drawer for discover tab */}
        {activeTab === 'discover' && (
          <BottomDrawer 
            isOpen={drawerOpen} 
            onClose={() => setDrawerOpen(false)}
            title="Nearby Jobs"
          >
            <div className="space-y-3">
              {jobs.map(job => (
                <div 
                  key={job.id}
                  className="p-4 bg-zinc-800/50 rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-white font-medium">{job.title}</h4>
                      <p className="text-zinc-500 text-sm">{job.company}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-zinc-500" />
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      {job.salary}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </BottomDrawer>
        )}
      </div>

      {/* Bottom navigation */}
      <div className="border-t border-zinc-800 bg-zinc-950">
        <div className="flex items-center justify-around p-2">
          {[
            { id: 'discover', icon: MapPin, label: 'Discover' },
            { id: 'applications', icon: Briefcase, label: 'Applications' },
            { id: 'messages', icon: MessageCircle, label: 'Messages' },
            { id: 'profile', icon: User, label: 'Profile' },
          ].map(tab => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-colors ${
                  isActive ? 'text-emerald-500' : 'text-zinc-500'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Modals */}
      <ResumeUploadModal 
        isOpen={showResumeModal} 
        onClose={() => setShowResumeModal(false)}
        onUpload={(file) => console.log('Upload:', file)}
      />

      <InterviewPreFlightModal
        isOpen={showInterviewModal}
        onClose={() => setShowInterviewModal(false)}
        interview={{ company: 'TechCorp Inc.' }}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={{ commute: 30, notifications: true }}
        onUpdate={(settings) => console.log('Update settings:', settings)}
      />
    </div>
  )
}
