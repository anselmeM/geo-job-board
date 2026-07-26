import { describe, it, expect } from 'vitest'
import { formatSalary, formatPostedDate, formatDateTime } from './format'

describe('formatSalary', () => {
  it('returns fallback when both salary fields are null', () => {
    expect(formatSalary({ salary_min: null, salary_max: null })).toBeNull()
    expect(formatSalary({ salary_min: null, salary_max: null }, 'Not specified'))
      .toBe('Not specified')
  })

  it('returns fallback when both salary fields are undefined', () => {
    expect(formatSalary({})).toBeNull()
  })

  it('returns null when called with null job', () => {
    expect(formatSalary(null)).toBeNull()
  })

  it('formats a full range with default USD currency', () => {
    expect(formatSalary({ salary_min: 50000, salary_max: 80000 }))
      .toBe('USD 50,000 - 80,000')
  })

  it('formats a full range with custom currency', () => {
    expect(formatSalary({ salary_min: 50000, salary_max: 80000, salary_currency: 'EUR' }))
      .toBe('EUR 50,000 - 80,000')
  })

  it('formats "From X" when only min is set', () => {
    expect(formatSalary({ salary_min: 50000, salary_max: null }))
      .toBe('From USD 50,000')
  })

  it('formats "Up to X" when only max is set', () => {
    expect(formatSalary({ salary_min: null, salary_max: 120000 }))
      .toBe('Up to USD 120,000')
  })

  it('handles large numbers with thousands separators', () => {
    expect(formatSalary({ salary_min: 150000, salary_max: 250000 }))
      .toBe('USD 150,000 - 250,000')
  })
})

describe('formatPostedDate', () => {
  it('returns empty string for null', () => {
    expect(formatPostedDate(null)).toBe('')
  })

  it('returns empty string for undefined', () => {
    expect(formatPostedDate(undefined)).toBe('')
  })

  it('formats a valid ISO date string', () => {
    const result = formatPostedDate('2026-03-15T10:00:00Z')
    expect(result).toMatch(/3\/15\/2026|15\/3\/2026|2026/)
  })
})

describe('formatDateTime', () => {
  it('returns empty string for null', () => {
    expect(formatDateTime(null)).toBe('')
  })

  it('returns empty string for undefined', () => {
    expect(formatDateTime(undefined)).toBe('')
  })

  it('formats a valid ISO date string with time', () => {
    const result = formatDateTime('2026-03-15T14:30:00Z')
    expect(result).toContain('2026')
  })
})
