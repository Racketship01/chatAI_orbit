export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
}

export interface ChatConversation {
  id: string
  title: string
  // Absent until the signed-in user opens this sidebar entry.
  messages?: ChatMessage[]
}

export interface ChatWorkspace {
  chats: ChatConversation[]
  activeId: string | null
  draft: string
  busy: boolean
  preview: string
  error: string
}
