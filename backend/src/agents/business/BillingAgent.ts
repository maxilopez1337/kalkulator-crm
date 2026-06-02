import { CommissionEngine } from '../../commission/CommissionEngine.js'
import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

interface BillingPayload {
  orderId: string
  quantity: number
  valuePerVoucher: number
  sellerLevel: number
  chain: string[]
}

export class BillingAgent extends AgentWorker {
  private commission = new CommissionEngine()

  constructor() {
    super({
      type: 'billing-agent',
      requiresApproval: ['invoice', 'contract', 'nota'],
      defaultComplexity: 0.8,
    })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    const p = data.payload as BillingPayload
    const totalNet = p.quantity * p.valuePerVoucher
    const commissions = this.commission.calculate({
      invoiceNet: totalNet,
      sellerLevel: p.sellerLevel,
      chain: p.chain,
    })

    const commissionText = commissions
      .map(c => `  Partner ${c.partnerId} (L${c.level}): ${c.rate * 100}% = ${c.amount} zł`)
      .join('\n')

    return `Jesteś billing-agentem systemu CRM Stratton. Wygeneruj notę księgową dla zamówienia.

Zamówienie ${p.orderId}:
- Liczba voucherów: ${p.quantity}
- Wartość jednostkowa: ${p.valuePerVoucher} zł
- Wartość netto łącznie: ${totalNet} zł

Rozliczenie prowizji:
${commissionText}

Kontekst klienta:
${context || 'Brak poprzedniego kontekstu.'}

Wygeneruj:
1. Numer noty księgowej (format NOTA/RRRR/NNN)
2. Podsumowanie pozycji noty
3. Wartość FV za obsługę (10% od wartości noty)
4. Listę wypłat prowizji z kwotami

Odpowiedź w języku polskim, format strukturalny.`
  }
}
