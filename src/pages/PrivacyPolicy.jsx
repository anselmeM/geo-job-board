import usePageMeta from '../hooks/usePageMeta'

function Section({ title, children }) {
  return (
    <>
      <h2 className="mt-10 text-xl font-semibold text-secondary-900">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-secondary-600">{children}</div>
    </>
  )
}

export default function PrivacyPolicy() {
  usePageMeta('Privacy Policy', {
    description: 'How GeoJobs collects, uses, and protects your personal information.',
  })

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-bold tracking-tight text-secondary-900">Privacy Policy</h1>
      <p className="mt-3 text-sm text-secondary-500">Last updated: December 2026</p>
      <p className="mt-6 leading-relaxed text-secondary-600">
        GeoJobs is a location-based job board that connects job seekers with employers. This policy
        explains what personal information we collect, how we use it, and the choices you have.
      </p>

      <Section title="Information we collect">
        <p>When you use GeoJobs, we collect:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="font-medium text-secondary-800">Account information</strong> — your
            email address, display name, and whether you registered as a job seeker or an employer.
          </li>
          <li>
            <strong className="font-medium text-secondary-800">Profile information</strong> — the
            bio, links, and avatar you add, plus company details and logos for employer accounts.
          </li>
          <li>
            <strong className="font-medium text-secondary-800">Job activity</strong> — applications
            you submit (including cover messages and the resume you choose), saved jobs, saved
            searches, and search terms.
          </li>
          <li>
            <strong className="font-medium text-secondary-800">Files you upload</strong> — resumes
            and company logos, stored in private storage and only accessed as described below.
          </li>
          <li>
            <strong className="font-medium text-secondary-800">Location you provide</strong> — city
            names and addresses you type when searching or posting a job. We geocode them using
            OpenStreetMap Nominatim and display jobs on OpenStreetMap tiles. We do not use your
            browser&apos;s geolocation.
          </li>
          <li>
            <strong className="font-medium text-secondary-800">Technical data</strong> — your
            sign-in session and theme preference, stored in your browser&apos;s local storage. We do
            not sell personal information and we do not use advertising cookies.
          </li>
        </ul>
      </Section>

      <Section title="How we use information">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            To create and secure your account, including sending sign-in and password-reset emails.
          </li>
          <li>To show you jobs, saved jobs, and searches, and to deliver your applications.</li>
          <li>To publish employer job postings and company profiles for signed-in users.</li>
          <li>To operate, maintain, and secure the service.</li>
        </ul>
      </Section>

      <Section title="Sharing">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="font-medium text-secondary-800">With employers you apply to</strong>{' '}
            — your application details and the resume attached to it are shared with that employer.
          </li>
          <li>
            <strong className="font-medium text-secondary-800">Publicly within GeoJobs</strong> —
            job postings and company profiles are visible to signed-in users.
          </li>
          <li>
            <strong className="font-medium text-secondary-800">Service providers</strong> — Supabase
            hosts our database, authentication, and file storage; OpenStreetMap provides map tiles
            and geocoding; our website hosting provider serves the site. These providers only
            receive the data needed to perform their functions.
          </li>
          <li>
            <strong className="font-medium text-secondary-800">Legal and safety</strong> — we may
            disclose information if required by law or to protect the rights, safety, and security
            of GeoJobs, our users, or the public.
          </li>
        </ul>
      </Section>

      <Section title="Storage and security">
        <p>
          Account data is stored with Supabase. Access is controlled per user: for example, resumes
          are stored in a private bucket that is only readable through short-lived signed links, and
          database row-level security restricts each user to their own records. No system is
          completely secure, but we use these controls to limit access to your information.
        </p>
      </Section>

      <Section title="Retention and deletion">
        <p>
          We keep your information while your account is active. You can update or delete much of it
          in the app (profile details, resumes, saved jobs, and saved searches). To request a copy
          of your information or deletion of your account and associated data, contact us at the
          email below. Backups may retain copies for a limited period after deletion.
        </p>
      </Section>

      <Section title="Your choices">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Update your profile and preferences at any time from your account.</li>
          <li>Remove resumes, saved jobs, and saved searches from within the app.</li>
          <li>
            Contact us to access, correct, or delete your personal information, subject to legal
            obligations we may have to retain certain records.
          </li>
        </ul>
      </Section>

      <Section title="Contact">
        <p>
          Questions about this policy or your information? Email us at{' '}
          <a
            href="mailto:amotchojr@gmail.com"
            className="font-medium text-primary-700 hover:underline"
          >
            amotchojr@gmail.com
          </a>
          .
        </p>
      </Section>
    </div>
  )
}
