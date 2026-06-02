import type { ModelId, ModelRoutingInput } from './types.js'

export class ModelRouter {
  select(input: ModelRoutingInput): ModelId {
    if (input.complexityScore < 0.3) return 'claude-haiku-4-5-20251001'
    if (input.complexityScore <= 0.7) return 'claude-sonnet-4-6'
    return 'claude-opus-4-7'
  }
}
