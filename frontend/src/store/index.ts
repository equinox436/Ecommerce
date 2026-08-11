/**
 * Store barrel — re-exports all Zustand stores.
 * Existing imports like `import { useAuthStore } from '../store'` continue to work.
 * Prefer importing directly from the slice file for new code:
 *   import { useAuthStore } from '../store/auth.store';
 */
export { useAuthStore } from './auth.store';
export { useCartStore } from './cart.store';
