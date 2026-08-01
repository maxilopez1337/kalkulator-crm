import type { CommissionInput, CommissionLineItem } from './commissionTypes.js'

// distance 0 (seller) = 10%, distance 1 = 5%, distance 2 = 2%
const UPLINE_RATES: Record<number, number> = { 0: 0.10, 1: 0.05, 2: 0.02 }

export class CommissionEngine {
  calculate(input: CommissionInput): CommissionLineItem[] {
    const { invoiceNet, sellerLevel, chain } = input
    const results: CommissionLineItem[] = []

    for (let distance = 0; distance <= 2; distance++) {
      const idx = sellerLevel - distance
      if (idx < 0) break

      const rate = UPLINE_RATES[distance]
      const partnerId = chain[idx]
      const amount = Math.round(invoiceNet * rate * 100) / 100

      results.push({ partnerId, level: idx, rate, amount })
    }

    return results
  }
}
