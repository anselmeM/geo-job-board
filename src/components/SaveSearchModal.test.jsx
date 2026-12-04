import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import SaveSearchModal from './SaveSearchModal'

describe('SaveSearchModal', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders nothing when closed', () => {
    const { container } = render(
      <SaveSearchModal isOpen={false} onClose={() => {}} onSave={() => {}} />,
    )
    expect(container.firstChild).toBeNull()
  })

  it('submits the trimmed name and closes on success', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    const onClose = vi.fn()
    render(<SaveSearchModal isOpen onClose={onClose} onSave={onSave} />)

    fireEvent.change(screen.getByLabelText('Search Name'), {
      target: { value: '  Remote React  ' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('button', { name: 'Save' })).toBeInTheDocument()
    expect(onSave).toHaveBeenCalledWith('Remote React')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps the modal open and logs when saving fails', async () => {
    const onSave = vi.fn().mockRejectedValue(new Error('nope'))
    const onClose = vi.fn()
    render(<SaveSearchModal isOpen onClose={onClose} onSave={onSave} />)

    fireEvent.change(screen.getByLabelText('Search Name'), { target: { value: 'x' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    // Wait for the rejected promise to be handled
    await vi.waitFor(() => expect(console.error).toHaveBeenCalled())
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Search Name')).toBeInTheDocument()
  })

  it('does not submit an empty or whitespace-only name', () => {
    const onSave = vi.fn()
    render(<SaveSearchModal isOpen onClose={() => {}} onSave={onSave} />)

    const submit = screen.getByRole('button', { name: 'Save' })
    expect(submit).toBeDisabled()

    fireEvent.change(screen.getByLabelText('Search Name'), { target: { value: '   ' } })
    expect(submit).toBeDisabled()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('closes via the Cancel button and the close icon', () => {
    const onClose = vi.fn()
    render(<SaveSearchModal isOpen onClose={onClose} onSave={() => {}} />)

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
