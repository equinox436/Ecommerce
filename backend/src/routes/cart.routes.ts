import { Router } from 'express';
import * as cartController from '../controllers/cart.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { cartItemSchema, updateCartItemSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/items', validate(cartItemSchema), cartController.addToCart);
router.put('/items/:productId', validate(updateCartItemSchema), cartController.updateCartItem);
router.delete('/items/:productId', cartController.removeFromCart);
router.delete('/', cartController.clearCart);

export default router;
