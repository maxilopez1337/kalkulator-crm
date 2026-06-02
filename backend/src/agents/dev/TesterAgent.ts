import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class TesterAgent extends AgentWorker {
  constructor() {
    super({ type: 'tester', requiresApproval: [], defaultComplexity: 0.2 })
  }

  protected buildPrompt(data: AgentJobData, _context: string): string {
    return `Jesteś specjalistą od testowania (Vitest, London School TDD). Napisz testy jednostkowe dla:\n${JSON.stringify(data.payload)}\nUżyj vi.fn() do mockowania zależności. Testy muszą być izolowane i deterministyczne.`
  }
}
