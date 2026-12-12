export const conversations = [
  {
    itemId: 'FI-014',
    itemTitle: 'Mochila azul',
    participant: 'Ana Mendoza',
    initials: 'AM',
    preview: 'Mochila azul · Abre la conversación para coordinar la devolución.',
    lastActivity: 'Hoy',
  },
]

export function conversationForItem(item) {
  const existing = conversations.find((conversation) => conversation.itemId === item.id)
  if (existing) return existing

  return {
    itemId: item.id,
    itemTitle: item.title,
    participant: item.owner,
    initials: item.owner.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
    preview: `${item.title} · Abre la conversación para coordinar la devolución.`,
    lastActivity: 'Ahora',
  }
}
