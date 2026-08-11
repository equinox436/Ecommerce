/** Supported payment gateways (Nepal ecosystem). */
export enum PaymentGateway {
  ESewa  = 'esewa',
  Khalti = 'khalti',
}

/** Payment lifecycle statuses. */
export enum PaymentStatus {
  Unpaid    = 'unpaid',
  Initiated = 'initiated',
  Paid      = 'paid',
  Failed    = 'failed',
  Refunded  = 'refunded',
}
