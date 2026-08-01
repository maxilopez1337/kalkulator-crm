import { describe, it, expect, vi } from 'vitest'

// Mock all external deps before importing BillingAgent
vi.mock('../../../src/config.js', () => ({
  config: {
    ANTHROPIC_API_KEY: 'test-key',
    DATABASE_URL: 'postgresql://localhost/test',
    REDIS_URL: 'redis://localhost:6379',
    PORT: 3001,
    NODE_ENV: 'test',
  },
}))

vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn().mockImplementation(() => ({
    messages: {
      create: vi.fn().mockResolvedValue({
        content: [{ type: 'text', text: 'NOTA/2026/001 wygenerowana dla zamówienia ORD-001' }],
      }),
    },
  })),
}))

import { BillingAgent } from '../../../src/agents/business/BillingAgent.js'

describe('BillingAgent', () => {
  it('builds prompt with commission details and calls model', async () => {
    const agent = new BillingAgent()
    const result = await agent.run({
      taskId: 't1',
      clientId: 'c1',
      payload: {
        orderId: 'ORD-001',
        quantity: 50,
        valuePerVoucher: 1000,
        sellerLevel: 1,
        chain: ['L0-partner', 'L1-partner'],
      },
      modelId: 'claude-opus-4-7',
    })
    expect(result).toContain('NOTA')
  })

  it('has correct requiresApproval list', () => {
    const agent = new BillingAgent()
    // Access agentConfig through the protected property via type assertion
    const config = (agent as unknown as { agentConfig: { requiresApproval: string[] } }).agentConfig
    expect(config.requiresApproval).toContain('invoice')
    expect(config.requiresApproval).toContain('contract')
    expect(config.requiresApproval).toContain('nota')
  })
})
