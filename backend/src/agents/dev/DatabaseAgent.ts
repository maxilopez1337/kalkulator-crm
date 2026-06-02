import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class DatabaseAgent extends AgentWorker {
  constructor() {
    super({ type: 'database-agent', requiresApproval: ['migration', 'drop'], defaultComplexity: 0.5 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    return `Jesteś ekspertem PostgreSQL. Wygeneruj migrację SQL lub zoptymalizuj zapytanie:\n${JSON.stringify(data.payload)}\nKontekst: ${context}`
  }
}
