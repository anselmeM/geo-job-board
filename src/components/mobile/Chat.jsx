import { useState } from 'react'
import { ArrowLeft, Building2, MessageCircle, Paperclip, Send, Smile, X } from 'lucide-react'

export function ChatInterface({ messages, onSendMessage, recipient }) {
  const [input, setInput] = useState('')

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage?.(input)
      setInput('')
    }
  }

  return (
    <div className="flex flex-col h-full bg-zinc-900 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 p-4 border-b border-zinc-800">
        <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center">
          <Building2 className="w-5 h-5 text-emerald-500" />
        </div>
        <div>
          <p className="text-white font-medium">{recipient?.name || 'Employer'}</p>
          <p className="text-zinc-500 text-xs">{recipient?.company || 'Company'}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages?.map((msg, i) => (
          <div key={i} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[75%] px-4 py-2 rounded-2xl ${
                msg.isMe
                  ? 'bg-emerald-500 text-white rounded-br-sm'
                  : 'bg-zinc-800 text-white rounded-bl-sm'
              }`}
            >
              <p className="text-sm">{msg.text}</p>
              <p className={`text-xs mt-1 ${msg.isMe ? 'text-emerald-200' : 'text-zinc-500'}`}>
                {msg.time}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-zinc-800">
        <div className="flex items-center gap-2">
          <button className="text-zinc-500 hover:text-white" aria-label="Attach a file">
            <Paperclip className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            aria-label="Message"
            className="flex-1 bg-zinc-800 border-none rounded-full px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button className="text-zinc-500 hover:text-white" aria-label="Add an emoji">
            <Smile className="w-5 h-5" />
          </button>
          <button
            onClick={handleSend}
            aria-label="Send message"
            className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center hover:bg-emerald-600 transition-colors"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
    </div>
  )
}

export function Inbox({ conversations, onSelectConversation }) {
  return (
    <div className="space-y-2">
      <h3 className="text-white font-semibold mb-4">Messages</h3>
      {!conversations?.length && (
        <div className="py-10 text-center">
          <p className="text-zinc-400 text-sm">No messages yet.</p>
          <p className="text-zinc-500 text-xs mt-1">Employers you apply to can reach you here.</p>
        </div>
      )}
      {conversations?.map((conv) => (
        <button
          key={conv.id}
          onClick={() => onSelectConversation?.(conv)}
          className="w-full flex items-center gap-3 p-3 bg-zinc-800/50 rounded-xl hover:bg-zinc-800 transition-colors text-left"
        >
          <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6 text-emerald-500" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-white font-medium truncate">{conv.name}</p>
              <span className="text-zinc-500 text-xs">{conv.time}</span>
            </div>
            <p className="text-zinc-500 text-sm truncate">{conv.lastMessage}</p>
          </div>
          {conv.unread > 0 && (
            <span className="w-5 h-5 bg-emerald-500 rounded-full text-xs text-white flex items-center justify-center">
              {conv.unread}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

export default ChatInterface
