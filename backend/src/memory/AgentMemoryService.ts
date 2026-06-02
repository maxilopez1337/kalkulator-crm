import type { Pool } from 'pg'
import type { AgentMemory, MemorySearchResult } from './types.js'

export class AgentMemoryService {
  constructor(private db: Pool) {}

  async save(memory: AgentMemory): Promise<string> {
    const { rows } = await this.db.query<{ id: string }>(
      `INSERT INTO agent_memory (client_id, agent_type, content, embedding, tags)
       VALUES ($1, $2, $3, $4::vector, $5)
       RETURNING id`,
      [
        memory.clientId ?? null,
        memory.agentType,
        memory.content,
        memory.embedding ? `[${memory.embedding.join(',')}]` : null,
        memory.tags,
      ],
    )
    return rows[0].id
  }

  async search(query: {
    embedding: number[]
    clientId?: string
    limit?: number
  }): Promise<MemorySearchResult[]> {
    const limit = query.limit ?? 5
    const vectorStr = `[${query.embedding.join(',')}]`

    const { rows } = await this.db.query<{
      id: string
      client_id: string
      agent_type: string
      content: string
      tags: string[]
      created_at: Date
      similarity: number
    }>(
      `SELECT id, client_id, agent_type, content, tags, created_at,
              1 - (embedding <=> $1::vector) AS similarity
       FROM agent_memory
       WHERE ($2::uuid IS NULL OR client_id = $2::uuid)
         AND embedding IS NOT NULL
       ORDER BY similarity DESC
       LIMIT $3`,
      [vectorStr, query.clientId ?? null, limit],
    )

    return rows.map(r => ({
      memory: {
        id: r.id,
        clientId: r.client_id,
        agentType: r.agent_type,
        content: r.content,
        tags: r.tags,
        createdAt: r.created_at,
      },
      similarity: r.similarity,
    }))
  }
}
