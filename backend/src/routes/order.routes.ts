import { Router } from 'express';
import * as orderController from '../controllers/order.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createOrderSchema, updateOrderStatusSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', orderController.listOrders);
router.get('/:id', orderController.getOrder);
router.post('/', validate(createOrderSchema), orderController.createOrder);
router.put('/:id/status', requireAdmin, validate(updateOrderStatusSchema), orderController.updateOrderStatus);

export default router;
