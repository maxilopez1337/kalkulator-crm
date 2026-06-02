export interface AgentConfig {
  type: string
  requiresApproval: string[]
  defaultComplexity: number
}

export interface AgentJobData {
  taskId: string
  clientId?: string
  payload: Record<string, unknown>
  modelId: string
}
