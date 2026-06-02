import { describe, it, expect, vi } from 'vitest'

// vi.hoisted ensures mockCreate is available both in the vi.mock factory
// (which is hoisted to top of file) and in test assertions below.
const { mockCreate } = vi.hoisted(() => {
  const mockCreate = vi.fn().mockResolvedValue({
    content: [{
      type: 'text',
      text: JSON.stringify([
        { agentType: 'billing-agent', complexityScore: 0.8, payload: { orderId: 'o1' }, requiresApproval: true },
        { agentType: 'reporting-agent', complexityScore: 0.2, payload: { clientId: 'c1' }, requiresApproval: false },
      ]),
    }],
  })
  return { mockCreate }
})

vi.mock('../../../src/config.js', () => ({
  config: {
    ANTHROPIC_API_KEY: 'test-key',
    DATABASE_URL: 'postgresql://localhost/test',
    REDIS_URL: 'redis://localhost:6379',
    PORT: 3001,
    NODE_ENV: 'test' as const,
  },
}))

vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn().mockImplementation(() => ({
    messages: { create: mockCreate },
  })),
}))

import { GoalPlanner } from '../../../src/coordinator/GoalPlanner.js'

describe('GoalPlanner', () => {
  it('decomposes order event into tasks', async () => {
    const planner = new GoalPlanner()
    const tasks = await planner.decompose({
      type: 'order.vouchers.created',
      payload: { orderId: 'o1', clientId: 'c1', quantity: 50, valuePerVoucher: 1000 },
    })
    expect(tasks).toHaveLength(2)
    expect(tasks[0].agentType).toBe('billing-agent')
    expect(tasks[0].id).toBeTruthy()
    expect(tasks[1].agentType).toBe('reporting-agent')
  })

  it('assigns clientId from event payload to each task', async () => {
    const planner = new GoalPlanner()
    const tasks = await planner.decompose({
      type: 'order.vouchers.created',
      payload: { orderId: 'o1', clientId: 'client-xyz', quantity: 10, valuePerVoucher: 500 },
    })
    expect(tasks[0].clientId).toBe('client-xyz')
  })
})
