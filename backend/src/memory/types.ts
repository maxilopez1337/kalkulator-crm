export interface AgentMemory {
  id?: string
  clientId?: string
  agentType: string
  content: string
  embedding?: number[]
  tags: string[]
  createdAt?: Date
}

export interface MemorySearchResult {
  memory: AgentMemory
  similarity: number
}
