/**
 * Validator barrel — re-exports all Zod schemas from per-domain files.
 * Existing imports like `import { registerSchema } from '../validators/schemas'`
 * continue to work without any changes to route files.
 */
export * from './auth.validator';
export * from './category.validator';
export * from './product.validator';
export * from './cart.validator';
export * from './order.validator';
export * from './payment.validator';
export * from './review.validator';
export * from './ai.validator';
export * from './inventory.validator';
