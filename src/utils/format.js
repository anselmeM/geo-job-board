export function formatSalary(job, fallback = null) {
  if (job?.salary_min == null && job?.salary_max == null) return fallback
  const currency = job.salary_currency || 'USD'
  const min = job.salary_min?.toLocaleString()
  const max = job.salary_max?.toLocaleString()
  if (min && max) return `${currency} ${min} - ${max}`
  if (min) return `From ${currency} ${min}`
  return `Up to ${currency} ${max}`
}

export function formatPostedDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString()
}

export function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString()
}
