import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, fireEvent, screen } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'
import { useState } from 'react'
import JobForm from './JobForm'
import { geocodingService } from '../services/geocodingService'

expect.extend(toHaveNoViolations)

vi.mock('../services/geocodingService', () => ({
  geocodingService: { geocodeAddress: vi.fn() },
}))

const baseFormData = {
  title: '',
  company_name: '',
  company_id: '',
  description: '',
  location_address: '',
  location_city: '',
  location_state: '',
  location_country: 'USA',
  latitude: '',
  longitude: '',
  salary_min: '',
  salary_max: '',
  salary_currency: 'USD',
  job_type: 'on-site',
  application_deadline: '',
  is_active: true,
}

/**
 * Stateful harness: JobForm's setFormData updates real state (so the
 * component re-renders) while still recording calls for assertions.
 */
function renderForm(props = {}) {
  const setFormData = vi.fn()
  function Harness() {
    const [data, setData] = useState({ ...baseFormData })
    const set = (updater) => {
      setFormData(updater)
      setData(updater)
    }
    return <JobForm formData={data} setFormData={set} {...props} />
  }
  const utils = render(<Harness />)
  return { ...utils, setFormData }
}

describe('JobForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('labels are associated with their controls', () => {
    renderForm()
    // getByLabelText throws if the label is not associated with a control.
    expect(screen.getByLabelText('Job Title *')).toHaveAttribute('id', 'job-title')
    expect(screen.getByLabelText('Street Address')).toHaveAttribute('id', 'job-address')
    expect(screen.getByLabelText('Min Salary')).toHaveAttribute('id', 'job-salary-min')
    expect(screen.getByLabelText('Currency')).toHaveAttribute('id', 'job-currency')
    expect(screen.getByLabelText('Application Deadline')).toHaveAttribute('id', 'job-deadline')
  })

  it('text inputs update the form state', () => {
    renderForm()
    fireEvent.change(screen.getByLabelText('Job Title *'), { target: { value: 'Dev' } })
    expect(screen.getByLabelText('Job Title *')).toHaveValue('Dev')
  })

  it('job type buttons set job_type', () => {
    renderForm()
    const remote = screen.getByRole('button', { name: /remote/i })
    fireEvent.click(remote)
    expect(remote).toHaveAttribute('aria-pressed', 'true')
  })

  it('currency select updates salary_currency', () => {
    renderForm()
    fireEvent.change(screen.getByLabelText('Currency'), { target: { value: 'EUR' } })
    expect(screen.getByLabelText('Currency')).toHaveValue('EUR')
  })

  it('is_active toggle updates state', () => {
    renderForm({ showIsActive: true })
    const toggle = screen.getByLabelText(/job is active/i)
    expect(toggle).toBeChecked()
    fireEvent.click(toggle)
    expect(toggle).not.toBeChecked()
  })

  it('updates every field through its control', () => {
    renderForm({ showIsActive: true })
    fireEvent.change(screen.getByLabelText('Job Title *'), { target: { value: 'Dev' } })
    fireEvent.change(screen.getByLabelText('Company Name *'), { target: { value: 'Acme' } })
    fireEvent.change(screen.getByLabelText('Description *'), { target: { value: 'Build things' } })
    fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Austin' } })
    fireEvent.change(screen.getByLabelText('State'), { target: { value: 'TX' } })
    fireEvent.change(screen.getByLabelText('Country'), { target: { value: 'USA' } })
    fireEvent.change(screen.getByLabelText('Min Salary'), { target: { value: '50000' } })
    fireEvent.change(screen.getByLabelText('Max Salary'), { target: { value: '80000' } })
    fireEvent.change(screen.getByLabelText('Latitude'), { target: { value: '30.2' } })
    fireEvent.change(screen.getByLabelText('Longitude'), { target: { value: '-97.7' } })
    fireEvent.change(screen.getByLabelText('Application Deadline'), {
      target: { value: '2026-06-01' },
    })

    expect(screen.getByLabelText('Job Title *')).toHaveValue('Dev')
    expect(screen.getByLabelText('City')).toHaveValue('Austin')
    expect(screen.getByLabelText('Min Salary')).toHaveValue(50000)
    expect(screen.getByLabelText('Application Deadline')).toHaveValue('2026-06-01')
  })

  it('geocoding fills coordinates on success', async () => {
    geocodingService.geocodeAddress.mockResolvedValue({ lat: 1.5, lng: 2.5 })
    renderForm()
    fireEvent.change(screen.getByLabelText('Street Address'), { target: { value: '1 Main St' } })
    fireEvent.click(screen.getByRole('button', { name: 'Lookup' }))

    // Button text flips to "Searching..." then back — waits for the lookup to settle.
    await screen.findByRole('button', { name: 'Lookup' })
    expect(geocodingService.geocodeAddress).toHaveBeenCalledWith('1 Main St')
    expect(screen.getByLabelText('Latitude')).toHaveValue('1.500000')
    expect(screen.getByLabelText('Longitude')).toHaveValue('2.500000')
  })

  it('geocoding reports an error when no result is found', async () => {
    geocodingService.geocodeAddress.mockResolvedValue(null)
    const onError = vi.fn()
    renderForm({ onError })
    fireEvent.change(screen.getByLabelText('Street Address'), { target: { value: 'nowhere' } })
    fireEvent.click(screen.getByRole('button', { name: 'Lookup' }))

    await screen.findByRole('button', { name: 'Lookup' })
    expect(onError).toHaveBeenCalledWith(
      'Could not find location. Please enter coordinates manually.',
    )
    expect(screen.getByLabelText('Latitude')).toHaveValue('')
  })

  it('geocoding reports a failure when the service throws', async () => {
    geocodingService.geocodeAddress.mockRejectedValue(new Error('network down'))
    const onError = vi.fn()
    renderForm({ onError })
    fireEvent.change(screen.getByLabelText('Street Address'), { target: { value: '1 Main St' } })
    fireEvent.click(screen.getByRole('button', { name: 'Lookup' }))

    await screen.findByRole('button', { name: 'Lookup' })
    expect(onError).toHaveBeenCalledWith('Geocoding failed. Please enter coordinates manually.')
  })

  it('geocoding validates a missing address first', () => {
    const onError = vi.fn()
    renderForm({ onError })
    fireEvent.click(screen.getByRole('button', { name: 'Lookup' }))
    expect(onError).toHaveBeenCalledWith('Please enter an address')
    expect(geocodingService.geocodeAddress).not.toHaveBeenCalled()
  })

  it('linked company can be detached via Change', () => {
    const { setFormData } = renderForm({ company: { id: 'c1', name: 'Acme', logo_url: null } })
    fireEvent.click(screen.getByRole('button', { name: 'Change' }))
    expect(setFormData).toHaveBeenCalledTimes(1)
    const cleared = setFormData.mock.calls[0][0]({ ...baseFormData })
    expect(cleared.company_id).toBe('')
    expect(cleared.company_name).toBe('')
  })

  it('create variant has no a11y violations', async () => {
    const { container } = renderForm({ showCompanyHint: true, showPlaceholders: true })
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('edit variant (is_active toggle) has no a11y violations', async () => {
    const { container } = renderForm({ showIsActive: true })
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('linked-company variant has no a11y violations', async () => {
    const { container } = renderForm({ company: { id: 'c1', name: 'Acme', logo_url: null } })
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
