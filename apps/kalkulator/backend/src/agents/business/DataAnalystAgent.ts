import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class DataAnalystAgent extends AgentWorker {
  constructor() {
    super({ type: 'data-analyst', requiresApproval: [], defaultComplexity: 0.5 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    const { nip, companyName } = data.payload as { nip: string; companyName: string }
    return `Jesteś data-analyst agentem CRM Stratton. Oceń potencjał leada.

Firma: ${companyName} (NIP: ${nip})
Kontekst historyczny: ${context || 'brak'}

Na podstawie dostępnych danych oceń:
1. Szacowana liczba pracowników (kategoria: <10, 10-50, 50-200, 200+)
2. Potencjalna wartość miesięczna voucherów (zł)
3. Poziom priorytetu leada: WYSOKI / ŚREDNI / NISKI
4. Rekomendacja: przydziel do handlowca czy potrzeba więcej danych?

Odpowiedź zwięzła, po polsku.`
  }
}
