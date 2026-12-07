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
    <div className="bg-secondary-900 rounded-2xl p-4 border border-secondary-800">
      <h3 className="font-mono text-[11px] uppercase tracking-wider text-secondary-400 mb-4">
        Application Status
      </h3>

      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-secondary-800" />
        <div
          className="absolute top-5 left-0 h-0.5 bg-primary-500 transition-all duration-500"
          style={{ width: `${(currentIndex / (PIPELINE_STAGES.length - 1)) * 100}%` }}
        />

        {PIPELINE_STAGES.map((stage, index) => {
          const Icon = PIPELINE_ICONS[stage.key]
          const isActive = index <= currentIndex
          const isCurrent = index === currentIndex

          return (
            <div key={stage.key} className="flex flex-col items-center relative z-10">
              <div
                data-testid={isCurrent ? 'pipeline-current-ring' : undefined}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isActive ? 'bg-primary-600 text-white' : 'bg-secondary-800 text-secondary-400'
                } ${isCurrent ? 'ring-4 ring-primary-500/30' : ''}`}
              >
                <PipelineIcon stage={stage.key} />
              </div>
              <span
                className={`text-xs mt-2 ${isActive ? 'text-secondary-50' : 'text-secondary-400'}`}
              >
                {stage.label}
              </span>
            </div>
          )
        })}
      </div>

      {application?.timeline && (
        <div data-testid="pipeline-timeline" className="mt-6 pt-4 border-t border-secondary-800">
          {application.timeline.map((event, i) => (
            <div key={i} className="flex items-start gap-3 mb-3">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-1.5" />
              <div>
                <p className="text-secondary-50 text-sm">{event.label}</p>
                <p className="text-secondary-400 text-xs font-mono">{event.date}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const BADGES = [
  { id: 'ironclad', label: 'Ironclad', icon: Shield, color: 'bg-primary-600', text: 'text-white' },
  { id: 'flash', label: 'Flash', icon: Zap, color: 'bg-accent-500', text: 'text-secondary-950' },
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
            data-testid={isActive ? 'trust-badge-active' : 'trust-badge-inactive'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
              isActive ? `${badge.color} ${badge.text}` : 'bg-secondary-800 text-secondary-400'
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
    <div className="fixed inset-0 z-50 bg-secondary-950/95 backdrop-blur-sm flex flex-col">
      <div className="flex items-center justify-center gap-2 p-6">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              s <= step ? 'w-8 bg-primary-500' : 'w-4 bg-secondary-700'
            }`}
          />
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {step === 1 && (
          <div className="w-full max-w-sm">
            <div className="w-16 h-16 bg-primary-500/15 rounded-full flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-primary-400" />
            </div>
            <h2 className="font-display text-3xl text-secondary-50 text-center mb-2">
              Enter your phone
            </h2>
            <p className="text-secondary-400 text-center mb-8">
              We will send you a verification code
            </p>

            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-4 py-4 bg-secondary-900 border border-secondary-700 rounded-xl text-secondary-50 text-lg focus:border-primary-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={phone.length < 10}
                className="w-full py-4 bg-primary-600 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-500 transition-colors"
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
              className="absolute top-6 left-6 text-secondary-400 hover:text-secondary-50"
              aria-label="Back"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>

            <div className="w-16 h-16 bg-primary-500/15 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-primary-400" />
            </div>
            <h2 className="font-display text-3xl text-secondary-50 text-center mb-2">
              Verify your number
            </h2>
            <p className="text-secondary-400 text-center mb-8">
              Enter the 6-digit code sent to {phone}
            </p>

            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full px-4 py-4 bg-secondary-900 border border-secondary-700 rounded-xl text-secondary-50 text-lg text-center tracking-[0.5em] focus:border-primary-500 focus:outline-none"
                maxLength={6}
              />
              <button
                type="submit"
                disabled={otp.length !== 6}
                className="w-full py-4 bg-primary-600 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-500 transition-colors"
              >
                Verify
              </button>
            </form>
          </div>
        )}

        {step === 3 && (
          <div className="w-full max-w-sm">
            <div className="w-16 h-16 bg-primary-500/15 rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap className="w-8 h-8 text-primary-400" />
            </div>
            <h2 className="font-display text-3xl text-secondary-50 text-center mb-2">
              Enable notifications
            </h2>
            <p className="text-secondary-400 text-center mb-8">
              Stay updated on new jobs and messages
            </p>

            <div className="space-y-3">
              {[
                { key: 'location', label: 'Location access' },
                { key: 'notifications', label: 'Push notifications' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => handlePermissionToggle(key)}
                  className="w-full flex items-center justify-between p-4 bg-secondary-900 border border-secondary-700 rounded-xl hover:border-secondary-600 transition-colors"
                >
                  <span className="text-secondary-50">{label}</span>
                  <div
                    className={`w-10 h-6 rounded-full transition-colors ${
                      permissions[key] ? 'bg-primary-600' : 'bg-secondary-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full mt-1 transition-transform ${
                        permissions[key] ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </div>
                </button>
              ))}

              <button
                onClick={onComplete}
                className="w-full py-4 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-500 transition-colors"
              >
                Get Started
              </button>

              <button
                onClick={onComplete}
                className="w-full py-3 text-secondary-400 text-sm hover:text-secondary-300"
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
