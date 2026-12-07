import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ArrowUpRight, Briefcase, Search, User } from 'lucide-react'

const CARD =
  'group bg-white rounded-2xl border border-secondary-200 p-6 text-left transition-all hover:border-secondary-400 hover:shadow-md'

function ActionCard({ index, icon: Icon, title, body, onClick }) {
  return (
    <button onClick={onClick} className={CARD}>
      <div className="flex items-start justify-between">
        <div className="rounded-xl bg-primary-50 p-3">
          <Icon className="h-6 w-6 text-primary-600" />
        </div>
        <span className="font-mono text-[11px] text-secondary-400">{index}</span>
      </div>
      <h3 className="mt-4 flex items-center gap-2 text-lg font-semibold text-secondary-900 group-hover:text-primary-700 transition-colors">
        {title}
        <ArrowUpRight className="h-4 w-4 text-secondary-400 group-hover:text-primary-600 transition-colors" />
      </h3>
      <p className="mt-2 text-secondary-600">{body}</p>
    </button>
  )
}

export default function Dashboard() {
  const { profile, isEmployer, isCandidate } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary-700">Workspace</p>
      <h1 className="mt-2 text-4xl sm:text-5xl text-secondary-900">
        Welcome{profile?.full_name ? `, ${profile.full_name}` : ''}!
      </h1>
      <p className="mt-2 font-mono text-xs uppercase tracking-wider text-secondary-500">
        Signed in as a {profile?.role}
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isCandidate && (
          <>
            <ActionCard
              index="01"
              icon={Search}
              title="Find Jobs"
              body="Search and filter jobs by location, salary, and more."
              onClick={() => navigate('/jobs')}
            />
            <ActionCard
              index="02"
              icon={Briefcase}
              title="Saved Jobs"
              body="View your saved job listings."
              onClick={() => navigate('/saved')}
            />
            <ActionCard
              index="03"
              icon={User}
              title="My Applications"
              body="Track your job applications."
              onClick={() => navigate('/saved')}
            />
          </>
        )}

        {isEmployer && (
          <>
            <ActionCard
              index="01"
              icon={Briefcase}
              title="Post a Job"
              body="Create a new job listing with location data."
              onClick={() => navigate('/jobs/new')}
            />
            <ActionCard
              index="02"
              icon={Search}
              title="My Job Listings"
              body="View and manage your posted jobs."
              onClick={() => navigate('/employer/jobs')}
            />
          </>
        )}

        {!isEmployer && !isCandidate && (
          <div className="bg-white rounded-2xl border border-secondary-200 p-6 sm:col-span-2 lg:col-span-3">
            <h3 className="text-lg font-semibold text-secondary-900">Complete Your Profile</h3>
            <p className="mt-2 text-secondary-600">
              Your account is set up. Start exploring jobs or post a position.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
