import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class SecurityArchitectAgent extends AgentWorker {
  constructor() {
    super({ type: 'security-architect', requiresApproval: ['audit', 'policy'], defaultComplexity: 0.9 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    return `Jesteś security architektem (OWASP, RODO, NIS2). Przeprowadź analizę bezpieczeństwa:\n${JSON.stringify(data.payload)}\nKontekst: ${context}`
  }
}
