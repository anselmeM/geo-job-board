import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChatInterface, Inbox } from './Chat'

describe('ChatInterface', () => {
  const messages = [
    { text: 'Hello there', isMe: false, time: '10:00 AM' },
    { text: 'Hi back', isMe: true, time: '10:01 AM' },
    { text: 'How are you?', isMe: false, time: '10:02 AM' },
  ]

  it('renders all messages', () => {
    render(<ChatInterface messages={messages} />)
    expect(screen.getByText('Hello there')).toBeInTheDocument()
    expect(screen.getByText('Hi back')).toBeInTheDocument()
    expect(screen.getByText('How are you?')).toBeInTheDocument()
  })

  it('renders recipient name and company when provided', () => {
    render(
      <ChatInterface messages={messages} recipient={{ name: 'Sarah Chen', company: 'TechCorp' }} />,
    )
    expect(screen.getByText('Sarah Chen')).toBeInTheDocument()
    expect(screen.getByText('TechCorp')).toBeInTheDocument()
  })

  it('falls back to "Employer" and "Company" when no recipient is given', () => {
    render(<ChatInterface messages={messages} />)
    expect(screen.getByText('Employer')).toBeInTheDocument()
    expect(screen.getByText('Company')).toBeInTheDocument()
  })

  it('applies different alignment for own vs other messages', () => {
    const { container } = render(<ChatInterface messages={messages} />)
    const ownMessage = container.querySelector('.justify-end')
    const otherMessage = container.querySelector('.justify-start')
    expect(ownMessage).toBeInTheDocument()
    expect(otherMessage).toBeInTheDocument()
  })

  it('applies distinct styling to own and other messages', () => {
    const { container } = render(<ChatInterface messages={messages} />)
    expect(container.querySelector('[data-testid="chat-own"]')).toBeInTheDocument()
    expect(container.querySelector('[data-testid="chat-other"]')).toBeInTheDocument()
  })

  it('shows the time for each message', () => {
    render(<ChatInterface messages={messages} />)
    expect(screen.getByText('10:00 AM')).toBeInTheDocument()
    expect(screen.getByText('10:01 AM')).toBeInTheDocument()
    expect(screen.getByText('10:02 AM')).toBeInTheDocument()
  })

  it('calls onSendMessage when the send button is clicked with non-empty input', async () => {
    const user = userEvent.setup()
    const onSendMessage = vi.fn()
    render(<ChatInterface messages={[]} onSendMessage={onSendMessage} />)

    const input = screen.getByPlaceholderText('Type a message...')
    await user.type(input, 'Hello world')

    const sendButton = input.parentElement.querySelector('[data-testid="chat-send"]')
    await user.click(sendButton)

    expect(onSendMessage).toHaveBeenCalledWith('Hello world')
  })

  it('clears the input after sending', async () => {
    const user = userEvent.setup()
    render(<ChatInterface messages={[]} onSendMessage={() => {}} />)

    const input = screen.getByPlaceholderText('Type a message...')
    await user.type(input, 'Hello world')

    const sendButton = input.parentElement.querySelector('[data-testid="chat-send"]')
    await user.click(sendButton)

    expect(input.value).toBe('')
  })

  it('sends the message when Enter is pressed', async () => {
    const user = userEvent.setup()
    const onSendMessage = vi.fn()
    render(<ChatInterface messages={[]} onSendMessage={onSendMessage} />)

    const input = screen.getByPlaceholderText('Type a message...')
    await user.type(input, 'Via Enter{enter}')

    expect(onSendMessage).toHaveBeenCalledWith('Via Enter')
  })

  it('does not call onSendMessage when input is empty (clicking send)', async () => {
    const user = userEvent.setup()
    const onSendMessage = vi.fn()
    render(<ChatInterface messages={[]} onSendMessage={onSendMessage} />)

    const input = screen.getByPlaceholderText('Type a message...')
    const sendButton = input.parentElement.querySelector('[data-testid="chat-send"]')
    await user.click(sendButton)

    expect(onSendMessage).not.toHaveBeenCalled()
  })

  it('does not call onSendMessage when input is only whitespace', async () => {
    const user = userEvent.setup()
    const onSendMessage = vi.fn()
    render(<ChatInterface messages={[]} onSendMessage={onSendMessage} />)

    const input = screen.getByPlaceholderText('Type a message...')
    await user.type(input, '   ')

    const sendButton = input.parentElement.querySelector('[data-testid="chat-send"]')
    await user.click(sendButton)

    expect(onSendMessage).not.toHaveBeenCalled()
  })

  it('handles empty messages array gracefully', () => {
    render(<ChatInterface messages={[]} />)
    expect(screen.queryByText('Hello there')).not.toBeInTheDocument()
  })

  it('handles missing messages prop gracefully', () => {
    render(<ChatInterface />)
    expect(screen.getByPlaceholderText('Type a message...')).toBeInTheDocument()
  })
})

describe('Inbox', () => {
  const conversations = [
    {
      id: '1',
      name: 'Sarah Chen',
      company: 'TechCorp',
      lastMessage: 'Thanks for applying!',
      time: '2h ago',
      unread: 2,
    },
    {
      id: '2',
      name: 'Mike Johnson',
      company: 'DesignLab',
      lastMessage: 'We loved your portfolio!',
      time: '1d ago',
      unread: 0,
    },
  ]

  it('renders the Messages heading', () => {
    render(<Inbox conversations={conversations} />)
    expect(screen.getByText('Messages')).toBeInTheDocument()
  })

  it('renders each conversation', () => {
    render(<Inbox conversations={conversations} />)
    expect(screen.getByText('Sarah Chen')).toBeInTheDocument()
    expect(screen.getByText('Mike Johnson')).toBeInTheDocument()
    expect(screen.getByText('Thanks for applying!')).toBeInTheDocument()
    expect(screen.getByText('We loved your portfolio!')).toBeInTheDocument()
  })

  it('renders the time for each conversation', () => {
    render(<Inbox conversations={conversations} />)
    expect(screen.getByText('2h ago')).toBeInTheDocument()
    expect(screen.getByText('1d ago')).toBeInTheDocument()
  })

  it('shows the unread count badge only for conversations with unread > 0', () => {
    render(<Inbox conversations={conversations} />)
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('calls onSelectConversation with the right conversation when clicked', async () => {
    const user = userEvent.setup()
    const onSelectConversation = vi.fn()
    render(<Inbox conversations={conversations} onSelectConversation={onSelectConversation} />)

    await user.click(screen.getByText('Sarah Chen'))
    expect(onSelectConversation).toHaveBeenCalledWith(conversations[0])
  })

  it('handles empty conversations array gracefully', () => {
    render(<Inbox conversations={[]} />)
    expect(screen.getByText('Messages')).toBeInTheDocument()
  })
})
