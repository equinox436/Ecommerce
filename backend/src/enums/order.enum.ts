/** Order lifecycle statuses. Mirrors the OrderStatus union in types/order.types.ts. */
export enum OrderStatus {
  Pending    = 'pending',
  Confirmed  = 'confirmed',
  Shipped    = 'shipped',
  Delivered  = 'delivered',
  Cancelled  = 'cancelled',
}
