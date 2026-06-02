interface CircuitBreakerConfig {
  threshold: number;
  windowMs: number;
}

interface AgentCircuit {
  failures: number;
  lastFailureAt: number;
  open: boolean;
}

export class CircuitBreaker {
  private circuits = new Map<string, AgentCircuit>();

  constructor(private cfg: CircuitBreakerConfig) {}

  recordFailure(agentType: string): void {
    const circuit = this.circuits.get(agentType) ?? { failures: 0, lastFailureAt: 0, open: false };
    circuit.failures++;
    circuit.lastFailureAt = Date.now();
    if (circuit.failures >= this.cfg.threshold) circuit.open = true;
    this.circuits.set(agentType, circuit);
  }

  isOpen(agentType: string): boolean {
    const circuit = this.circuits.get(agentType);
    if (!circuit) return false;
    if (circuit.open && Date.now() - circuit.lastFailureAt > this.cfg.windowMs) {
      circuit.open = false;
      circuit.failures = 0;
    }
    return circuit.open;
  }

  reset(agentType: string): void {
    this.circuits.delete(agentType);
  }
}
