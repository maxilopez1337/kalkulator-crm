import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class DevopsAgent extends AgentWorker {
  constructor() {
    super({ type: 'devops-agent', requiresApproval: ['deploy', 'infrastructure'], defaultComplexity: 0.5 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    return `Jesteś DevOps inżynierem (Docker, Hetzner VPS, GitHub Actions). Wykonaj zadanie:\n${JSON.stringify(data.payload)}\nKontekst: ${context}`
  }
}
