import { Router } from 'express';
import * as inventoryController from '../controllers/inventory.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  restockSchema,
  reserveSchema,
  releaseSchema,
  updateInventorySchema,
} from '../validators/schemas';

const router = Router();

router.get('/', authenticate, requireAdmin, inventoryController.listInventory);
router.get('/low-stock', authenticate, requireAdmin, inventoryController.getLowStock);
router.get('/:productId', authenticate, inventoryController.getInventory);
router.patch('/:productId', authenticate, requireAdmin, validate(updateInventorySchema), inventoryController.updateInventory);
router.post('/restock', authenticate, requireAdmin, validate(restockSchema), inventoryController.restock);
router.post('/reserve', authenticate, requireAdmin, validate(reserveSchema), inventoryController.reserve);
router.post('/release', authenticate, requireAdmin, validate(releaseSchema), inventoryController.release);

export default router;