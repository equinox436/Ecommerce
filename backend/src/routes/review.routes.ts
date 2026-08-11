import { Router } from 'express';
import * as reviewController from '../controllers/review.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { reviewSchema, reviewUpdateSchema } from '../validators/schemas';

const router = Router();

router.get('/product/:productId', reviewController.getProductReviews);
router.post('/', authenticate, validate(reviewSchema), reviewController.createReview);
router.put('/:id', authenticate, validate(reviewUpdateSchema), reviewController.updateReview);
router.delete('/:id', authenticate, reviewController.deleteReview);

export default router;
