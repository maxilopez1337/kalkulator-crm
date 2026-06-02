import { EventEmitter } from 'node:events'
import type { DomainEvent } from './eventTypes.js'

type Handler<T extends DomainEvent> = (event: T) => void | Promise<void>

export class DomainEventBus {
  private emitter = new EventEmitter()

  on<T extends DomainEvent>(type: T['type'], handler: Handler<T>): void {
    this.emitter.on(type, handler)
  }

  emit(event: DomainEvent): void {
    this.emitter.emit(event.type, event)
  }
}
