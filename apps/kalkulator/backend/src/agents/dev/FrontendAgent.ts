import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class FrontendAgent extends AgentWorker {
  constructor() {
    super({ type: 'frontend-agent', requiresApproval: [], defaultComplexity: 0.2 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    return `Jesteś ekspertem React 19 + TypeScript + Tailwind CSS. Wygeneruj komponent:\n${JSON.stringify(data.payload)}\nKontekst: ${context}`
  }
}
