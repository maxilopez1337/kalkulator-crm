import Anthropic from '@anthropic-ai/sdk'
import { config } from '../../config.js'
import type { AgentConfig, AgentJobData } from './agentTypes.js'

const anthropic = new Anthropic({ apiKey: config.ANTHROPIC_API_KEY })

export abstract class AgentWorker {
  constructor(protected agentConfig: AgentConfig) {}

  async run(data: AgentJobData): Promise<string> {
    const context = data.clientId
      ? await this.recallContext(data.clientId)
      : ''

    const prompt = this.buildPrompt(data, context)
    const response = await anthropic.messages.create({
      model: data.modelId,
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    })

    const first = response.content[0]
    const result = first?.type === 'text' ? first.text : ''
    return result
  }

  protected abstract buildPrompt(data: AgentJobData, context: string): string

  protected async recallContext(_clientId: string): Promise<string> {
    // Stub — will be wired to pgvector in Task 6
    return ''
  }
}
