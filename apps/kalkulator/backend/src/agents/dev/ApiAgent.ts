import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class ApiAgent extends AgentWorker {
  constructor() {
    super({ type: 'api-agent', requiresApproval: [], defaultComplexity: 0.5 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    return `Jesteś ekspertem REST API (Fastify, OpenAPI). Zaprojektuj lub zaimplementuj endpoint:\n${JSON.stringify(data.payload)}\nKontekst: ${context}`
  }
}
