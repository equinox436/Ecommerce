import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { authenticate, optionalAuthenticate, requireAdmin } from '../middleware/auth';
import { validate, validateQuery } from '../middleware/validate';
import { createProductSchema, updateProductSchema, productQuerySchema } from '../validators/schemas';
import upload from '../middleware/upload';

const router = Router();

router.get('/', validateQuery(productQuerySchema as any), productController.listProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/trending', productController.getTrendingProducts);
router.get('/recommended', productController.getRecommendedProducts);
router.get('/deals', productController.getDeals);
router.get('/new-arrivals', productController.getNewArrivals);
router.get('/search', productController.searchProducts);
// optionalAuthenticate: records a product view when a user is signed in.
router.get('/:id', optionalAuthenticate, productController.getProduct);
router.post('/', authenticate, requireAdmin, upload.array('images', 5), validate(createProductSchema), productController.createProduct);
router.put('/:id', authenticate, requireAdmin, upload.array('images', 5), validate(updateProductSchema), productController.updateProduct);
router.delete('/:id', authenticate, requireAdmin, productController.deleteProduct);

export default router;