import { describe, it, expect, vi } from 'vitest'
import { DomainEventBus } from '../../../src/events/DomainEventBus.js'

describe('DomainEventBus', () => {
  it('calls subscriber when event is emitted', () => {
    const bus = new DomainEventBus()
    const handler = vi.fn()
    bus.on('client.nip.added', handler)
    bus.emit({ type: 'client.nip.added', payload: { nip: '1234567890', clientId: 'c1' } })
    expect(handler).toHaveBeenCalledOnce()
  })

  it('does not call other event subscribers', () => {
    const bus = new DomainEventBus()
    const handler = vi.fn()
    bus.on('order.vouchers.created', handler)
    bus.emit({ type: 'client.nip.added', payload: { nip: '1234567890', clientId: 'c1' } })
    expect(handler).not.toHaveBeenCalled()
  })
})
