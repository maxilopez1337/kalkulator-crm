export interface CommissionInput {
  invoiceNet: number
  sellerLevel: number   // 0, 1, 2, 3, ...
  chain: string[]       // [L0-id, L1-id, L2-id, ...] ordered from root
}

export interface CommissionLineItem {
  partnerId: string
  level: number
  rate: number
  amount: number
}
