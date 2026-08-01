export type DomainEventType =
  | 'client.nip.added'
  | 'client.status.signed'
  | 'order.vouchers.created'
  | 'month.end'
  | 'code.pr.opened'

export interface ClientNipAddedEvent {
  type: 'client.nip.added'
  payload: { clientId: string; nip: string }
}

export interface ClientStatusSignedEvent {
  type: 'client.status.signed'
  payload: { clientId: string; contractId: string }
}

export interface OrderVouchersCreatedEvent {
  type: 'order.vouchers.created'
  payload: { orderId: string; clientId: string; quantity: number; valuePerVoucher: number }
}

export interface MonthEndEvent {
  type: 'month.end'
  payload: { year: number; month: number }
}

export interface CodePrOpenedEvent {
  type: 'code.pr.opened'
  payload: { prId: string; prUrl: string; diffSummary: string }
}

export type DomainEvent =
  | ClientNipAddedEvent
  | ClientStatusSignedEvent
  | OrderVouchersCreatedEvent
  | MonthEndEvent
  | CodePrOpenedEvent
