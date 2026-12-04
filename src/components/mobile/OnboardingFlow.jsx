import { useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  Mail,
  Send,
  Shield,
  Zap,
  Check,
  MessageCircle,
} from 'lucide-react'

const PIPELINE_STAGES = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'viewed', label: 'Viewed' },
  { key: 'interview', label: 'Interview' },
  { key: 'hired', label: 'Hired' },
]

const PIPELINE_ICONS = {
  submitted: Send,
  viewed: () => <Shield className="w-5 h-5" />,
  interview: MessageCircle,
  hired: Check,
}

function PipelineIcon({ stage }) {
  const Icon = PIPELINE_ICONS[stage]
  return typeof Icon === 'function' && Icon.prototype && Icon.prototype.render ? (
    <Icon />
  ) : (
    <Icon className="w-5 h-5" />
  )
}

export function ApplicationPipeline({ application }) {
  const currentStage = application?.status || 'submitted'
  const currentIndex = PIPELINE_STAGES.findIndex((s) => s.key === currentStage)

  return (
    <div className="bg-zinc-900 rounded-2xl p-4">
      <h3 className="text-white font-semibold mb-4">Application Status</h3>

      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-zinc-800" />
        <div
          className="absolute top-5 left-0 h-0.5 bg-emerald-500 transition-all duration-500"
          style={{ width: `${(currentIndex / (PIPELINE_STAGES.length - 1)) * 100}%` }}
        />

        {PIPELINE_STAGES.map((stage, index) => {
          const Icon = PIPELINE_ICONS[stage.key]
          const isActive = index <= currentIndex
          const isCurrent = index === currentIndex

          return (
            <div key={stage.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isActive ? 'bg-emerald-500 text-white' : 'bg-zinc-800 text-zinc-500'
                } ${isCurrent ? 'ring-4 ring-emerald-500/30' : ''}`}
              >
                <PipelineIcon stage={stage.key} />
              </div>
              <span className={`text-xs mt-2 ${isActive ? 'text-white' : 'text-zinc-500'}`}>
                {stage.label}
              </span>
            </div>
          )
        })}
      </div>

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

const BADGES = [
  { id: 'ironclad', label: 'Ironclad', icon: Shield, color: 'bg-blue-500' },
  { id: 'flash', label: 'Flash', icon: Zap, color: 'bg-yellow-500' },
]

export function TrustBadges({ badges }) {
  return (
    <div className="flex gap-2">
      {BADGES.map((badge) => {
        const Icon = badge.icon
        const isActive = badges?.includes(badge.id)

        return (
          <div
            key={badge.id}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
              isActive ? `${badge.color} text-white` : 'bg-zinc-800 text-zinc-500'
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

export function OnboardingFlow({ isOpen, onComplete }) {
  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [permissions, setPermissions] = useState({
    location: false,
    notifications: false,
  })

  if (!isOpen) return null

  const handlePhoneSubmit = (e) => {
    e.preventDefault()
    setStep(2)
  }

  const handleOtpSubmit = (e) => {
    e.preventDefault()
    if (otp.length === 6) {
      setStep(3)
    }
  }

  const handlePermissionToggle = (key) => {
    setPermissions((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/95 backdrop-blur-sm flex flex-col">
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

      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {step === 1 && (
          <div className="w-full max-w-sm">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">Enter your phone</h2>
            <p className="text-zinc-400 text-center mb-8">We will send you a verification code</p>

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
            <button
              onClick={() => setStep(1)}
              className="absolute top-6 left-6 text-zinc-400 hover:text-white"
            >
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
          </div>
        )}

        {step === 3 && (
          <div className="w-full max-w-sm">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">Enable notifications</h2>
            <p className="text-zinc-400 text-center mb-8">Stay updated on new jobs and messages</p>

            <div className="space-y-3">
              {[
                { key: 'location', label: 'Location access' },
                { key: 'notifications', label: 'Push notifications' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => handlePermissionToggle(key)}
                  className="w-full flex items-center justify-between p-4 bg-zinc-900 border border-zinc-700 rounded-xl hover:border-zinc-600 transition-colors"
                >
                  <span className="text-white">{label}</span>
                  <div
                    className={`w-10 h-6 rounded-full transition-colors ${permissions[key] ? 'bg-emerald-500' : 'bg-zinc-700'}`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full mt-1 transition-transform ${permissions[key] ? 'translate-x-5' : 'translate-x-1'}`}
                    />
                  </div>
                </button>
              ))}

              <button
                onClick={onComplete}
                className="w-full py-4 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-colors"
              >
                Get Started
              </button>

              <button
                onClick={onComplete}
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
