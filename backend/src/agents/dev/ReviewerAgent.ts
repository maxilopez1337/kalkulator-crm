import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class ReviewerAgent extends AgentWorker {
  constructor() {
    super({ type: 'reviewer', requiresApproval: [], defaultComplexity: 0.5 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    const { diff } = data.payload as { diff: string }
    return `Jesteś senior code reviewerem. Przejrzyj poniższy diff pod kątem: typesafety, błędów logicznych, OWASP Top 10, wydajności.\n\nDiff:\n${diff}\nKontekst: ${context}`
  }
}
