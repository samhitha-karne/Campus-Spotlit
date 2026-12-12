
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Messages.css'

const initialChats = [
  { id: 1, name: 'Ananya Reddy', avatar: 'https://i.pravatar.cc/100?img=47', message: 'Hey! Are you coming to the fest?', time: '2m', online: true },
  { id: 2, name: 'Rahul Varma', avatar: 'https://i.pravatar.cc/100?img=12', message: 'That reel was awesome 🔥', time: '15m', online: true },
  { id: 3, name: 'Sneha Kapoor', avatar: 'https://i.pravatar.cc/100?img=44', message: 'Thank you so much!', time: '1h', online: false },
  { id: 4, name: 'Arjun Kumar', avatar: 'https://i.pravatar.cc/100?img=13', message: 'See you tomorrow!', time: 'Yesterday', online: false }
]

function Messages() {
  const [chats, setChats] = useState(initialChats)
  const [selected, setSelected] = useState(initialChats[0])
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [conversation, setConversation] = useState([
    { id: 1, sender: 'them', text: 'Hey! Are you coming to the fest?' },
    { id: 2, sender: 'me', text: 'Yes! Definitely. It sounds exciting 😍' },
    { id: 3, sender: 'them', text: 'Awesome! Let’s meet near the main stage.' }
  ])

  const sendMessage = (e) => {
    e.preventDefault()
    if (!message.trim()) return
    setConversation(prev => [...prev, { id: Date.now(), sender: 'me', text: message.trim() }])
    setChats(prev => prev.map(chat => chat.id === selected.id ? { ...chat, message: message.trim(), time: 'Now' } : chat))
    setMessage('')
  }

  const visibleChats = chats.filter(chat => chat.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <main className="messages-page">
      <header className="messages-header">
        <Link to="/home" className="messages-brand">✦ Campus <strong>Spotlit</strong></Link>
        <Link to="/profile" className="messages-profile">◉</Link>
      </header>

      <div className="messages-layout">
        <aside className="messages-sidebar">
          <h2>Campus Spotlit</h2>
          <Link to="/home">⌂ <span>Home</span></Link>
          <Link to="/reels">▷ <span>Reels</span></Link>
          <Link to="/profile">◉ <span>Profile</span></Link>
          <Link to="/notifications">♡ <span>Notifications</span></Link>
          <Link to="/messages" className="selected">✉ <span>Messages</span></Link>
          <Link to="/settings">⚙ <span>Settings</span></Link>
        </aside>

        <section className="messages-panel">
          <div className="chat-list">
            <div className="chat-list-heading">
              <h1>Messages</h1>
              <span>✎</span>
            </div>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search conversations..." />
            <div className="chat-list-items">
              {visibleChats.map(chat => (
                <button key={chat.id} className={`chat-person ${selected.id === chat.id ? 'active' : ''}`} onClick={() => {
                  setSelected(chat)
                  setConversation([{ id: Date.now(), sender: 'them', text: chat.message }])
                }}>
                  <div className="chat-avatar-wrap">
                    <img src={chat.avatar} alt={chat.name} />
                    {chat.online && <i />}
                  </div>
                  <div className="chat-person-info">
                    <strong>{chat.name}</strong>
                    <p>{chat.message}</p>
                  </div>
                  <small>{chat.time}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="chat-window">
            <div className="chat-window-header">
              <img src={selected.avatar} alt={selected.name} />
              <div><strong>{selected.name}</strong><small>{selected.online ? '● Active now' : 'Campus Spotlit member'}</small></div>
            </div>
            <div className="chat-messages">
              <div className="chat-date">TODAY</div>
              {conversation.map(item => (
                <div key={item.id} className={`chat-bubble ${item.sender === 'me' ? 'mine' : ''}`}>{item.text}</div>
              ))}
            </div>
            <form className="chat-compose" onSubmit={sendMessage}>
              <input value={message} onChange={e => setMessage(e.target.value)} placeholder="Write a message..." />
              <button type="submit">➤</button>
            </form>
          </div>
        </section>
      </div>

      <nav className="messages-mobile-nav">
        <Link to="/home">⌂<small>Home</small></Link>
        <Link to="/reels">▷<small>Reels</small></Link>
        <Link to="/messages" className="active">✉<small>Messages</small></Link>
        <Link to="/notifications">♡<small>Alerts</small></Link>
        <Link to="/profile">◉<small>Profile</small></Link>
      </nav>
    </main>
  )
}

export default Messages
