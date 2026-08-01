import { createQueue, createWorker } from './bullmqClient.js'
import { ModelRouter } from '../coordinator/ModelRouter.js'
import { CircuitBreaker } from '../error/CircuitBreaker.js'
import { BillingAgent } from '../agents/business/BillingAgent.js'
import { ReportingAgent } from '../agents/business/ReportingAgent.js'
import { DataAnalystAgent } from '../agents/business/DataAnalystAgent.js'
import { TaxEngineAgent } from '../agents/business/TaxEngineAgent.js'
import { CoderAgent } from '../agents/dev/CoderAgent.js'
import { ReviewerAgent } from '../agents/dev/ReviewerAgent.js'
import { TesterAgent } from '../agents/dev/TesterAgent.js'
import { ArchitectAgent } from '../agents/dev/ArchitectAgent.js'
import { SecurityArchitectAgent } from '../agents/dev/SecurityArchitectAgent.js'
import { DatabaseAgent } from '../agents/dev/DatabaseAgent.js'
import { ApiAgent } from '../agents/dev/ApiAgent.js'
import { FrontendAgent } from '../agents/dev/FrontendAgent.js'
import { DevopsAgent } from '../agents/dev/DevopsAgent.js'
import type { AgentJobData } from '../agents/base/agentTypes.js'

const router = new ModelRouter()
const breaker = new CircuitBreaker({ threshold: 3, windowMs: 5 * 60 * 1000 })

const agentInstances = {
  'billing-agent': new BillingAgent(),
  'reporting-agent': new ReportingAgent(),
  'data-analyst': new DataAnalystAgent(),
  'tax-engine-agent': new TaxEngineAgent(),
  'coder': new CoderAgent(),
  'reviewer': new ReviewerAgent(),
  'tester': new TesterAgent(),
  'architect': new ArchitectAgent(),
  'security-architect': new SecurityArchitectAgent(),
  'database-agent': new DatabaseAgent(),
  'api-agent': new ApiAgent(),
  'frontend-agent': new FrontendAgent(),
  'devops-agent': new DevopsAgent(),
} as const

export function registerAllWorkers(): void {
  for (const [agentType, agent] of Object.entries(agentInstances)) {
    createWorker(agentType, async (job) => {
      if (breaker.isOpen(agentType)) {
        throw new Error(`Circuit open for ${agentType}`)
      }
      try {
        const data = job.data as AgentJobData
        return await agent.run(data)
      } catch (err) {
        breaker.recordFailure(agentType)
        throw err
      }
    })
  }
}

export function getQueue(agentType: string) {
  return createQueue(agentType)
}

export { router }
