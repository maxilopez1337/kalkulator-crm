import { describe, it, expect } from 'vitest'
import { ModelRouter } from '../../../src/coordinator/ModelRouter.js'

describe('ModelRouter', () => {
  const router = new ModelRouter()

  it('routes complexity < 0.3 to Haiku', () => {
    expect(router.select({ complexityScore: 0.1 })).toBe('claude-haiku-4-5-20251001')
  })

  it('routes complexity 0.3–0.7 to Sonnet', () => {
    expect(router.select({ complexityScore: 0.5 })).toBe('claude-sonnet-4-6')
  })

  it('routes complexity > 0.7 to Opus', () => {
    expect(router.select({ complexityScore: 0.9 })).toBe('claude-opus-4-7')
  })

  it('routes exactly 0.3 to Sonnet', () => {
    expect(router.select({ complexityScore: 0.3 })).toBe('claude-sonnet-4-6')
  })

  it('routes exactly 0.7 to Sonnet', () => {
    expect(router.select({ complexityScore: 0.7 })).toBe('claude-sonnet-4-6')
  })
})
