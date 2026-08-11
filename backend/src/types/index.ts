/**
 * Central type barrel.
 * All domain types are now in per-domain files; this re-exports every symbol
 * so existing imports like `import { IUser } from '../types'` continue to work.
 */
export * from './user.types';
export * from './product.types';
export * from './category.types';
export * from './cart.types';
export * from './order.types';
export * from './payment.types';
export * from './review.types';
export * from './inventory.types';
// Express augmentation — imported for side-effects by the entry point.
export * from './express.d';
