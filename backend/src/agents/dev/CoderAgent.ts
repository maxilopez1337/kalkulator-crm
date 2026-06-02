import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class CoderAgent extends AgentWorker {
  constructor() {
    super({ type: 'coder', requiresApproval: [], defaultComplexity: 0.5 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    return `Jesteś senior TypeScript developerem. Zaimplementuj poniższe zadanie zgodnie z DDD, strict TypeScript, bez any.\n\nZadanie: ${JSON.stringify(data.payload)}\nKontekst: ${context}`
  }
}
