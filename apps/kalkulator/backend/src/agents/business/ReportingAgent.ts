import { AgentWorker } from '../base/AgentWorker.js'
import type { AgentJobData } from '../base/agentTypes.js'

export class ReportingAgent extends AgentWorker {
  constructor() {
    super({ type: 'reporting-agent', requiresApproval: [], defaultComplexity: 0.2 })
  }

  protected buildPrompt(data: AgentJobData, context: string): string {
    const { clientId, month, year, savingsData } = data.payload as {
      clientId: string
      month: number
      year: number
      savingsData: Record<string, number>
    }
    return `Jesteś reporting-agentem CRM Stratton. Wygeneruj miesięczny raport oszczędności.

Klient ID: ${clientId}
Okres: ${month}/${year}
Dane oszczędności: ${JSON.stringify(savingsData)}
Kontekst: ${context || 'brak'}

Wygeneruj raport zawierający:
1. Łączne oszczędności ZUS pracodawcy (zł)
2. Łączne oszczędności ZUS pracownika (zł)
3. Porównanie z poprzednim miesiącem (jeśli dostępne w kontekście)
4. Wykres tekstowy trendów (ASCII)
5. Rekomendacja dla klienta

Format: czytelny dla klienta, po polsku.`
  }
}
