import { describe, it, expect } from 'vitest'
import { CommissionEngine } from '../../../src/commission/CommissionEngine.js'

describe('CommissionEngine', () => {
  const engine = new CommissionEngine()

  it('L0 sells: L0=10%, no upline', () => {
    const result = engine.calculate({ invoiceNet: 10_000, sellerLevel: 0, chain: ['L0-id'] })
    expect(result).toEqual([
      { partnerId: 'L0-id', level: 0, rate: 0.10, amount: 1_000 },
    ])
  })

  it('L1 sells: L1=10%, L0=5%', () => {
    const result = engine.calculate({
      invoiceNet: 10_000,
      sellerLevel: 1,
      chain: ['L0-id', 'L1-id'],
    })
    expect(result).toEqual([
      { partnerId: 'L1-id', level: 1, rate: 0.10, amount: 1_000 },
      { partnerId: 'L0-id', level: 0, rate: 0.05, amount: 500 },
    ])
  })

  it('L2 sells: L2=10%, L1=5%, L0=2%', () => {
    const result = engine.calculate({
      invoiceNet: 10_000,
      sellerLevel: 2,
      chain: ['L0-id', 'L1-id', 'L2-id'],
    })
    expect(result).toEqual([
      { partnerId: 'L2-id', level: 2, rate: 0.10, amount: 1_000 },
      { partnerId: 'L1-id', level: 1, rate: 0.05, amount: 500 },
      { partnerId: 'L0-id', level: 0, rate: 0.02, amount: 200 },
    ])
  })

  it('L3 sells: L3=10%, L2=5%, L1=2%, L0=0%', () => {
    const result = engine.calculate({
      invoiceNet: 10_000,
      sellerLevel: 3,
      chain: ['L0-id', 'L1-id', 'L2-id', 'L3-id'],
    })
    expect(result).toEqual([
      { partnerId: 'L3-id', level: 3, rate: 0.10, amount: 1_000 },
      { partnerId: 'L2-id', level: 2, rate: 0.05, amount: 500 },
      { partnerId: 'L1-id', level: 1, rate: 0.02, amount: 200 },
    ])
    expect(result.find(r => r.partnerId === 'L0-id')).toBeUndefined()
  })

  it('rounds to 2 decimal places', () => {
    const result = engine.calculate({ invoiceNet: 10_001, sellerLevel: 0, chain: ['L0-id'] })
    expect(result[0].amount).toBe(1_000.1)
  })
})
