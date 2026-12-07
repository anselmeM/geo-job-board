import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { Briefcase, Loader, Mail, Save, User } from 'lucide-react'

export default function Profile() {
  const { user, profile, updateProfile } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    resume_url: profile?.resume_url || '',
    skills: profile?.skills?.join(', ') || '',
  })

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const skillsArray = formData.skills
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s)

      await updateProfile({
        full_name: formData.full_name,
        resume_url: formData.resume_url || null,
        skills: skillsArray.length > 0 ? skillsArray : null,
      })

      setMessage('Profile updated successfully!')
    } catch (err) {
      console.error('Error updating profile:', err)
      const msg = err?.message || 'Failed to update profile. Please try again.'
      setMessage(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl text-secondary-900 mb-6">My Profile</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {message && (
          <div
            className={`px-4 py-3 rounded-lg ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}
          >
            {message}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-secondary-200 p-6">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="profile-full-name"
                className="block text-sm font-medium text-secondary-700 mb-1"
              >
                <User className="h-4 w-4 inline mr-1" />
                Full Name
              </label>
              <input
                id="profile-full-name"
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData((prev) => ({ ...prev, full_name: e.target.value }))}
                className="w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-sm font-medium text-secondary-700 mb-1"
              >
                <Mail className="h-4 w-4 inline mr-1" />
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-3 border border-secondary-200 rounded-lg bg-secondary-50 text-secondary-500"
              />
              <p className="text-sm text-secondary-400 mt-1">Email cannot be changed</p>
            </div>

            <div>
              <label
                htmlFor="profile-resume-url"
                className="block text-sm font-medium text-secondary-700 mb-1"
              >
                <Briefcase className="h-4 w-4 inline mr-1" />
                Resume / Portfolio URL
              </label>
              <input
                id="profile-resume-url"
                type="url"
                value={formData.resume_url}
                onChange={(e) => setFormData((prev) => ({ ...prev, resume_url: e.target.value }))}
                className="w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder="https://yourportfolio.com"
              />
            </div>

            <div>
              <label
                htmlFor="profile-skills"
                className="block text-sm font-medium text-secondary-700 mb-1"
              >
                Skills (comma separated)
              </label>
              <input
                id="profile-skills"
                type="text"
                value={formData.skills}
                onChange={(e) => setFormData((prev) => ({ ...prev, skills: e.target.value }))}
                className="w-full px-4 py-3 border border-secondary-300 rounded-xl bg-white shadow-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder="React, Node.js, Python, SQL"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 py-3 px-6 border border-transparent rounded-full shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? <Loader className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
          Save Profile
        </button>
      </form>
    </div>
  )
}
