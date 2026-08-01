import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class TaxEngineAgent extends AgentWorker {
  constructor() {
    super({ type: 'tax-engine-agent', requiresApproval: [], defaultComplexity: 0.5 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    const { grossSalary, voucherValue, contractType } = data.payload as {
      grossSalary: number
      voucherValue: number
      contractType: 'UOP' | 'UZ'
    }
    return `Jesteś tax-engine-agentem CRM Stratton. Oblicz optymalizację wynagrodzenia wg modelu Eliton Prime™ PLUS.

Dane wejściowe:
- Wynagrodzenie brutto: ${grossSalary} zł
- Świadczenie niepieniężne (voucher): ${voucherValue} zł
- Typ umowy: ${contractType}

Oblicz (rok 2025):
1. Oszczędności ZUS pracodawcy (zł i %)
2. Oszczędności ZUS pracownika (zł i %)
3. Podstawa ZUS po optymalizacji
4. Składka PIT od świadczenia niepieniężnego
5. Wynagrodzenie netto pracownika w obu modelach

Kontekst: ${context || 'brak'}
Odpowiedź: tabela porównawcza, po polsku.`
  }
}
