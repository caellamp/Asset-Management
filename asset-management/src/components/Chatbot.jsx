import { useEffect, useRef, useState } from 'react'
import { chatAPI } from '../services/api'
import './Chatbot.css'

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! How can I help you today?' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef(null)

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMsg = { from: 'user', text: input }
    setMessages(msgs => [...msgs, userMsg])
    setInput('')
    setLoading(true)

    try {
      const conversation = [
        { role: 'system', content: 'You are a helpful assistant for asset management.' },
        ...[...messages, userMsg].map(m => ({
          role: m.from === 'user' ? 'user' : 'assistant',
          content: m.text
        }))
      ]

      const res = await chatAPI.send(conversation)
      const botText = res.data.reply || 'Sorry, I could not process your request.'
      setMessages(msgs => [...msgs, { from: 'bot', text: botText }])
    } catch (err) {
      setMessages(msgs => [...msgs, { from: 'bot', text: 'Sorry, I could not process your request.' }])
    } finally {
      setLoading(false)
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }
  }

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen])

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          className="chatbot-fab"
          aria-label="Open chatbot"
          onClick={() => setIsOpen(true)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="24"
            height="24"
            focusable="false"
          >
            <path fill="#ffffff" d="M20 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3.586L12 21.414 16.414 17H20a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z" />
            <circle cx="8.5" cy="10.5" r="1.4" fill="#4f8cff" />
            <circle cx="12" cy="10.5" r="1.4" fill="#4f8cff" />
            <circle cx="15.5" cy="10.5" r="1.4" fill="#4f8cff" />
          </svg>
        </button>
      )}

      {isOpen && (
        <div className="chatbot-widget" role="dialog" aria-label="AI Chatbot" aria-modal="false">
          <div className="chatbot-header">
            <span className="chatbot-title">AI Chatbot</span>
            <button
              type="button"
              className="chatbot-minimize"
              aria-label="Minimize chatbot"
              onClick={() => setIsOpen(false)}
            >
              ⤵
            </button>
          </div>
          <div className="chatbot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg ${msg.from}`}>
                {msg.text}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <form className="chatbot-input" onSubmit={sendMessage}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()}>Send</button>
          </form>
        </div>
      )}
    </>
  )
}

export default Chatbot;