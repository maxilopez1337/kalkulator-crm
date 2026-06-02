import { Queue, Worker, type Job, type ConnectionOptions } from 'bullmq'
import { Redis } from 'ioredis'
import { config } from '../config.js'

/** Shared ioredis client for direct Redis operations (non-BullMQ). */
export const redis = new Redis(config.REDIS_URL, { maxRetriesPerRequest: null })

/** BullMQ connection options derived from the same URL without sharing the ioredis instance.
 *  BullMQ bundles its own ioredis; passing a shared Redis instance causes type conflicts. */
const bullmqConnection: ConnectionOptions = { url: config.REDIS_URL }

export function createQueue(name: string): Queue {
  return new Queue(name, { connection: bullmqConnection })
}

export function createWorker(
  name: string,
  handler: (job: Job) => Promise<unknown>,
): Worker {
  return new Worker(name, handler, {
    connection: bullmqConnection,
    concurrency: 2,
  })
}
