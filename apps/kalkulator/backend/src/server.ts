import Fastify from 'fastify'
import websocket from '@fastify/websocket'
import { AgentCoordinator } from './coordinator/AgentCoordinator.js'
import { DomainEventBus } from './events/DomainEventBus.js'
import { WebSocketNotifier } from './approval/WebSocketNotifier.js'
import { registerAllWorkers } from './queue/WorkerRegistry.js'
import { initDb } from './db.js'
import { config } from './config.js'
import type { DomainEvent } from './events/eventTypes.js'

const app = Fastify({ logger: true })
await app.register(websocket)

const coordinator = new AgentCoordinator()
const eventBus = new DomainEventBus()
const wsNotifier = new WebSocketNotifier()

app.post<{ Body: DomainEvent }>('/events', async (request, reply) => {
  const event = request.body
  eventBus.emit(event)
  const plan = await coordinator.onEvent(event)
  return reply.send({ ok: true, plan })
})

app.post<{ Params: { taskId: string }; Body: { approved: boolean } }>(
  '/approvals/:taskId',
  async (request, reply) => {
    const { taskId } = request.params
    const { approved } = request.body
    return reply.send({ taskId, approved, recorded: true })
  },
)

app.get('/ws', { websocket: true }, (socket) => {
  wsNotifier.register(socket)
  socket.send(JSON.stringify({ type: 'connected', message: 'Agent coordinator connected' }))
})

app.get('/health', async () => ({ ok: true, timestamp: new Date().toISOString() }))

async function start(): Promise<void> {
  await initDb()
  registerAllWorkers()
  await app.listen({ port: config.PORT, host: '0.0.0.0' })
}

start().catch(console.error)
