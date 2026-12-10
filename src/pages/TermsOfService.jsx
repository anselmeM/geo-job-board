import usePageMeta from '../hooks/usePageMeta'

function Section({ title, children }) {
  return (
    <>
      <h2 className="mt-10 text-xl font-semibold text-secondary-900">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-secondary-600">{children}</div>
    </>
  )
}

export default function TermsOfService() {
  usePageMeta('Terms of Service', {
    description: 'The terms that govern using GeoJobs as a job seeker or an employer.',
  })

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-bold tracking-tight text-secondary-900">Terms of Service</h1>
      <p className="mt-3 text-sm text-secondary-500">Last updated: December 2026</p>
      <p className="mt-6 leading-relaxed text-secondary-600">
        Welcome to GeoJobs. By creating an account or using the service, you agree to these terms.
        If you do not agree, please do not use GeoJobs.
      </p>

      <Section title="The service">
        <p>
          GeoJobs is a location-based job board. We provide the platform where employers post jobs
          and candidates search for and apply to them. GeoJobs is not a party to any employment
          relationship that results from using the service, and we do not guarantee interviews,
          offers, or employment outcomes.
        </p>
      </Section>

      <Section title="Accounts">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Provide accurate information when you register and keep it up to date.</li>
          <li>
            Keep your password confidential and notify us of unauthorized use of your account.
          </li>
          <li>
            Register with the account type that matches how you use GeoJobs (job seeker or
            employer).
          </li>
          <li>You must be legally able to enter into a binding agreement in your country.</li>
        </ul>
        <p>We may suspend or terminate accounts that violate these terms or misuse the service.</p>
      </Section>

      <Section title="Job seekers">
        <p>
          Job seekers are responsible for the accuracy of their applications, resumes, and profile
          information. When you apply to a job, the details of that application — including the
          resume you select — are shared with that employer.
        </p>
      </Section>

      <Section title="Employers">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Post only genuine, lawful openings with accurate location, type, and salary information.
          </li>
          <li>
            Do not charge candidates any fee to apply, interview, or be considered for a role.
          </li>
          <li>
            You are responsible for your hiring decisions and for complying with applicable
            employment and anti-discrimination laws.
          </li>
        </ul>
      </Section>

      <Section title="Content you submit">
        <p>
          You keep ownership of the content you submit — job postings, company profiles, resumes,
          and applications. You grant GeoJobs a license to store, display, and transmit that content
          as needed to operate the service, including showing job postings to signed-in users and
          delivering applications to the employers you apply to. You confirm you have the rights to
          submit everything you post.
        </p>
      </Section>

      <Section title="Acceptable use">
        <p>Do not use GeoJobs to:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Post unlawful, misleading, or fraudulent content, or impersonate another person or
            company.
          </li>
          <li>Send spam or unsolicited bulk communications.</li>
          <li>Scrape, harvest, or automatically collect listings or user data.</li>
          <li>Interfere with the service, bypass security controls, or upload malicious files.</li>
        </ul>
      </Section>

      <Section title="Third-party services">
        <p>
          GeoJobs uses Supabase for accounts and data storage and OpenStreetMap for maps and
          geocoding. Your use of those services is also subject to their terms. We are not
          responsible for third-party sites or services linked from GeoJobs.
        </p>
      </Section>

      <Section title="Disclaimers">
        <p>
          The service is provided &quot;as is&quot; without warranties of any kind. Job listings and
          company information are provided by employers and may be inaccurate or out of date —
          verify details with the employer before applying or traveling for an interview.
        </p>
      </Section>

      <Section title="Limitation of liability">
        <p>
          To the maximum extent permitted by law, GeoJobs and its operators are not liable for
          indirect, incidental, or consequential damages arising from your use of the service or
          from employment decisions made through it.
        </p>
      </Section>

      <Section title="Changes">
        <p>
          We may update these terms from time to time. Material changes will be reflected on this
          page with a new &quot;Last updated&quot; date. Continued use of GeoJobs after changes take
          effect constitutes acceptance of the updated terms.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about these terms? Email us at{' '}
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
