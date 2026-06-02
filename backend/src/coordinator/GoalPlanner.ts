import Anthropic from '@anthropic-ai/sdk'
import { randomUUID } from 'node:crypto'
import { config } from '../config.js'
import type { DomainEvent } from '../events/eventTypes.js'
import type { Task } from './types.js'

const anthropic = new Anthropic({ apiKey: config.ANTHROPIC_API_KEY })

export class GoalPlanner {
  async decompose(event: DomainEvent): Promise<Task[]> {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `You are an agent coordinator. Given this domain event, return a JSON array of tasks to execute.
Each task: { agentType, complexityScore (0.0-1.0), payload (object), requiresApproval (boolean) }

Available agents: billing-agent, reporting-agent, data-analyst, tax-engine-agent,
  coder, reviewer, tester, architect, security-architect, database-agent, api-agent, frontend-agent, devops-agent

Event: ${JSON.stringify(event)}

Return ONLY valid JSON array, no markdown.`,
      }],
    })

    const first = response.content[0]
    const text = first?.type === 'text' ? first.text : '[]'
    const raw = JSON.parse(text) as Array<Omit<Task, 'id' | 'clientId'>>

    return raw.map(t => ({
      ...t,
      id: randomUUID(),
      clientId: (event.payload as Record<string, string>)['clientId'],
    }))
  }
}
