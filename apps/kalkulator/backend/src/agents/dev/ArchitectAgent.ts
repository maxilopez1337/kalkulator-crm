import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class ArchitectAgent extends AgentWorker {
  constructor() {
    super({ type: 'architect', requiresApproval: ['design', 'schema'], defaultComplexity: 0.8 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    return `Jesteś architektem systemów (DDD, event sourcing). Zaprojektuj rozwiązanie dla:\n${JSON.stringify(data.payload)}\nKontekst: ${context}`
  }
}
