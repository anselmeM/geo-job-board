import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import {
  ArrowLeft,
  Building2,
  Briefcase,
  ChevronRight,
  DollarSign,
  Loader,
  LogOut,
  MapPin,
  MessageCircle,
  Search,
  Settings,
  Upload,
  User,
} from 'lucide-react'
import { OnboardingFlow } from '../components/mobile/OnboardingFlow'
import { BottomDrawer } from '../components/mobile/BottomDrawer'
import { DiscoveryMap } from '../components/mobile/DiscoveryMap'
import { ApplicationPipeline, TrustBadges } from '../components/mobile/OnboardingFlow'
import { ChatInterface, Inbox } from '../components/mobile/Chat'
import {
  ResumeUploadModal,
  InterviewPreFlightModal,
  SettingsModal,
} from '../components/mobile/Modals'
import { useJobs, useSavedJobs } from '../hooks/useJobs'
import { useCandidateApplications } from '../hooks/useAnalytics'
import { formatSalary, formatPostedDate } from '../utils/format'

export default function MobileCandidatePage() {
  const { user, profile, signOut } = useAuth()
  const { toast } = useToast()

  async function handleSignOut() {
    try {
      await signOut()
    } catch (err) {
      console.error('Error signing out:', err)
      toast.error('Failed to sign out. Please try again.')
    }
  }

  const [activeTab, setActiveTab] = useState('discover')
  const [showOnboarding, setShowOnboarding] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(true)
  const [showResumeModal, setShowResumeModal] = useState(false)
  const [interviewApp, setInterviewApp] = useState(null)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [activeChat, setActiveChat] = useState(null)

  // Real data
  const { data: jobsData, isLoading: jobsLoading } = useJobs({}, 1)
  const { data: candidateApplications = [], isLoading: applicationsLoading } =
    useCandidateApplications()
  const { data: savedJobs = [] } = useSavedJobs()
  const jobs = jobsData?.jobs ?? []

  // Map-friendly projection of real jobs (only the ones with coordinates).
  const mapJobs = jobs
    .filter((job) => job.latitude != null && job.longitude != null)
    .map((job) => ({
      id: job.id,
      title: job.title,
      company: job.company_name,
      lat: job.latitude,
      lng: job.longitude,
      salary: formatSalary(job, 'Salary not listed'),
    }))

  const applications = candidateApplications.map((app) => ({
    id: app.id,
    job: {
      title: app.job?.title || 'Untitled job',
      company: app.job?.company_name || '',
    },
    status: app.status || 'submitted',
    timeline: (app.timeline?.length
      ? app.timeline
      : [{ status: app.status || 'submitted', created_at: app.applied_at }]
    ).map((event) => ({
      label: String(event.status || '').replace(/-/g, ' '),
      date: formatPostedDate(event.created_at || app.applied_at),
    })),
  }))

  // Chat has no backend yet — the inbox shows its empty state instead of
  // pretending a conversation exists.
  const conversations = []
  const messages = []

  const stats = {
    applications: candidateApplications.length,
    saved: savedJobs.length,
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'discover':
        return (
          <div className="h-full flex flex-col">
            <div className="p-4 bg-zinc-950">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search jobs, companies..."
                  className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 relative">
              <DiscoveryMap jobs={mapJobs} />
            </div>
          </div>
        )

      case 'applications':
        return (
          <div className="p-4 space-y-4">
            <h2 className="text-xl font-bold text-white mb-4">My Applications</h2>

            {applicationsLoading ? (
              <div className="flex justify-center py-10">
                <Loader className="w-8 h-8 text-emerald-500 animate-spin" />
              </div>
            ) : applications.length === 0 ? (
              <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 text-center">
                <p className="text-zinc-400">You haven't applied to any jobs yet.</p>
                <p className="text-zinc-500 text-sm mt-1">
                  Browse the Discover tab to find something you like.
                </p>
              </div>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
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
                      onClick={() => setInterviewApp(app)}
                      className="w-full mt-4 py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-colors"
                    >
                      Prepare for Interview
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )

      case 'messages':
        if (activeChat) {
          return (
            <div className="h-full flex flex-col">
              <div className="flex items-center gap-3 p-4 border-b border-zinc-800">
                <button
                  onClick={() => setActiveChat(null)}
                  className="text-zinc-500 hover:text-white"
                >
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
                  onSendMessage={() => toast.success('Message sent')}
                  recipient={activeChat}
                />
              </div>
            </div>
          )
        }

        return (
          <div className="p-4">
            <Inbox conversations={conversations} onSelectConversation={setActiveChat} />
          </div>
        )

      case 'profile':
        return (
          <div className="p-4 space-y-6">
            <div className="text-center">
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white">{profile?.full_name || 'Candidate'}</h2>
              <p className="text-zinc-500">{user?.email}</p>

              <TrustBadges badges={['ironclad']} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Applied', value: stats.applications },
                { label: 'Saved', value: stats.saved },
              ].map((s) => (
                <div key={s.label} className="bg-zinc-900 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-emerald-500">{s.value}</p>
                  <p className="text-zinc-500 text-xs">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
              <h3 className="text-white font-semibold mb-3">Resume</h3>
              <button
                onClick={() => setShowResumeModal(true)}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-zinc-700 rounded-xl text-zinc-400 hover:border-emerald-500 hover:text-emerald-500 transition-colors"
              >
                <Upload className="w-5 h-5" />
                Upload Resume
              </button>
            </div>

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
                onClick={handleSignOut}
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
      <OnboardingFlow isOpen={showOnboarding} onComplete={() => setShowOnboarding(false)} />

      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h1 className="text-xl font-bold text-white">GeoJobs</h1>
          <button
            onClick={() => setShowSettingsModal(true)}
            className="w-10 h-10 bg-zinc-900 rounded-full flex items-center justify-center"
          >
            <Settings className="w-5 h-5 text-zinc-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">{renderContent()}</div>

        {activeTab === 'discover' && (
          <BottomDrawer
            isOpen={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            title="Nearby Jobs"
          >
            <div className="space-y-3">
              {jobsLoading ? (
                <div className="flex justify-center py-6">
                  <Loader className="w-6 h-6 text-emerald-500 animate-spin" />
                </div>
              ) : jobs.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-zinc-400 text-sm">No jobs posted yet.</p>
                  <p className="text-zinc-500 text-xs mt-1">
                    Check back soon — new jobs appear here.
                  </p>
                </div>
              ) : (
                jobs.map((job) => (
                  <div
                    key={job.id}
                    className="p-4 bg-zinc-800/50 rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-white font-medium">{job.title}</h4>
                        <p className="text-zinc-500 text-sm">{job.company_name}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-zinc-500" />
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {[job.location_city, job.location_state].filter(Boolean).join(', ') ||
                          job.location_country}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        {formatSalary(job, 'Not listed')}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </BottomDrawer>
        )}
      </div>

      <div className="border-t border-zinc-800 bg-zinc-950">
        <div className="flex items-center justify-around p-2">
          {[
            { id: 'discover', icon: MapPin, label: 'Discover' },
            { id: 'applications', icon: Briefcase, label: 'Applications' },
            { id: 'messages', icon: MessageCircle, label: 'Messages' },
            { id: 'profile', icon: User, label: 'Profile' },
          ].map((tab) => {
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

      <ResumeUploadModal isOpen={showResumeModal} onClose={() => setShowResumeModal(false)} />

      <InterviewPreFlightModal
        isOpen={!!interviewApp}
        onClose={() => setInterviewApp(null)}
        interview={{ company: interviewApp?.job?.company }}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={{ commute: 30, notifications: true }}
        onUpdate={() => toast.success('Settings updated')}
      />
    </div>
  )
}
