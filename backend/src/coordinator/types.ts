export type ModelId =
  | 'claude-haiku-4-5-20251001'
  | 'claude-sonnet-4-6'
  | 'claude-opus-4-7'

export type AgentType =
  | 'architect' | 'coder' | 'reviewer' | 'security-architect' | 'tester'
  | 'database-agent' | 'api-agent' | 'frontend-agent' | 'devops-agent'
  | 'tax-engine-agent' | 'reporting-agent' | 'data-analyst' | 'billing-agent'

export interface Task {
  id: string
  agentType: AgentType
  complexityScore: number
  payload: Record<string, unknown>
  clientId?: string
  requiresApproval: boolean
}

export interface ExecutionPlan {
  goalSummary: string
  tasks: Task[]
}

export interface ModelRoutingInput {
  complexityScore: number
}
