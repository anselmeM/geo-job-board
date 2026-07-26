import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import {
  ArrowLeft, Building2, Briefcase, ChevronRight, DollarSign,
  LogOut, MapPin, MessageCircle, Search, Settings, Upload, User,
} from 'lucide-react'
import {
  OnboardingFlow,
} from '../components/mobile/OnboardingFlow'
import { BottomDrawer } from '../components/mobile/BottomDrawer'
import { DiscoveryMap } from '../components/mobile/DiscoveryMap'
import { ApplicationPipeline, TrustBadges } from '../components/mobile/OnboardingFlow'
import { ChatInterface, Inbox } from '../components/mobile/Chat'
import {
  ResumeUploadModal, InterviewPreFlightModal, SettingsModal,
} from '../components/mobile/Modals'

export default function MobileCandidatePage() {
  const { user, profile, signOut } = useAuth()

  const [activeTab, setActiveTab] = useState('discover')
  const [showOnboarding, setShowOnboarding] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(true)
  const [showResumeModal, setShowResumeModal] = useState(false)
  const [showInterviewModal, setShowInterviewModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [activeChat, setActiveChat] = useState(null)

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
              <DiscoveryMap />
            </div>
          </div>
        )

      case 'applications':
        return (
          <div className="p-4 space-y-4">
            <h2 className="text-xl font-bold text-white mb-4">My Applications</h2>

            {applications.map((app) => (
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
            <div className="text-center">
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white">{profile?.full_name || 'Candidate'}</h2>
              <p className="text-zinc-500">{user?.email}</p>

              <TrustBadges badges={['ironclad']} />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Applied', value: stats.applications },
                { label: 'Views', value: stats.views },
                { label: 'Interviews', value: stats.interviews },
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

              <div className="mt-4 flex flex-wrap gap-2">
                {['React', 'Node.js', 'TypeScript', 'Python', 'SQL'].map((skill) => (
                  <span key={skill} className="px-3 py-1 bg-zinc-800 text-zinc-400 text-sm rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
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
      <OnboardingFlow
        isOpen={showOnboarding}
        onComplete={() => setShowOnboarding(false)}
      />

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

        <div className="flex-1 overflow-y-auto">
          {renderContent()}
        </div>

        {activeTab === 'discover' && (
          <BottomDrawer
            isOpen={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            title="Nearby Jobs"
          >
            <div className="space-y-3">
              {jobs.map((job) => (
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

      <ResumeUploadModal
        isOpen={showResumeModal}
        onClose={() => setShowResumeModal(false)}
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
