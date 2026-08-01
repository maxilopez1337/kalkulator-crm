import type { AgentJobData } from '../agents/base/agentTypes.js'
import type { DomainEvent } from '../events/eventTypes.js'
import type { ExecutionPlan } from './types.js'
import { GoalPlanner } from './GoalPlanner.js'
import { ModelRouter } from './ModelRouter.js'
import { getQueue } from '../queue/WorkerRegistry.js'

export class AgentCoordinator {
  private planner = new GoalPlanner()
  private router = new ModelRouter()

  async onEvent(event: DomainEvent): Promise<ExecutionPlan> {
    const tasks = await this.planner.decompose(event)

    const enrichedTasks = tasks.map(task => ({
      ...task,
      modelId: this.router.select({ complexityScore: task.complexityScore }),
    }))

    for (const task of enrichedTasks) {
      const queue = getQueue(task.agentType)
      await queue.add(task.agentType, {
        taskId: task.id,
        clientId: task.clientId,
        payload: task.payload,
        modelId: task.modelId,
      } satisfies AgentJobData & { modelId: string }, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 30_000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      })
    }

    return {
      goalSummary: `Processed ${event.type}: ${tasks.length} tasks queued`,
      tasks: enrichedTasks,
    }
  }
}
