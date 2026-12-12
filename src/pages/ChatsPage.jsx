import { campusItems } from '../data/items'
import { conversationForItem, conversations } from '../data/conversations'

function ChatsPage({ chatMessages, onOpenChat }) {
  const savedItemIds = Object.keys(chatMessages).filter((itemId) => chatMessages[itemId].length > 0)
  const newConversations = savedItemIds
    .filter((itemId) => !conversations.some((conversation) => conversation.itemId === itemId))
    .map((itemId) => campusItems.find((item) => item.id === itemId))
    .filter(Boolean)
    .map(conversationForItem)
  const conversationList = [...conversations, ...newConversations]

  return (
    <section className="workspace-page chats-page">
      <header className="page-heading">
        <p className="section-eyebrow">MENSAJES PRIVADOS</p>
        <h1>Chats</h1>
        <p>Retoma tus conversaciones sobre objetos del campus.</p>
      </header>
      <div className="conversation-list">
        {conversationList.map((conversation) => (
          <article className="conversation-card" key={conversation.itemId}>
            <div className="conversation-heading">
              <span className="profile-avatar" aria-hidden="true">{conversation.initials}</span>
              <h2>{conversation.participant}</h2>
              <span className="conversation-time">{conversation.lastActivity}</span>
            </div>
            <p className="conversation-item">{conversation.itemTitle} · {conversation.itemId}</p>
            <p className="conversation-preview">{chatMessages[conversation.itemId]?.at(-1)?.content || 'Retoma la conversación donde la dejaste.'}</p>
            <button className="button button-primary" type="button" onClick={() => onOpenChat(conversation.itemId)}>Abrir conversación</button>
          </article>
        ))}
      </div>
    </section>
  )
}

export default ChatsPage
