import { Router } from 'express';
import * as aiController from '../controllers/ai.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { chatSchema, ragSearchSchema, contentGenerationSchema } from '../validators/schemas';
import { z } from 'zod';

const router = Router();

router.use(authenticate);

// Recommendations
router.get('/recommendations', aiController.getRecommendations);
router.get('/similar/:productId', aiController.getSimilar);
router.get('/trending', aiController.getTrending);
router.get('/recently-viewed', aiController.getRecentlyViewed);

// Conversational + search
router.post('/chat', validate(chatSchema), aiController.chat);
router.post('/search', validate(ragSearchSchema), aiController.search);

// Admin: AI content generation (descriptions, SEO titles/meta, tags)
router.post('/content/generate', requireAdmin, validate(contentGenerationSchema), aiController.generateContent);

router.get('/forecast/:productId', aiController.forecast);
router.post(
  '/image-search',
  validate(z.object({ imageUrl: z.string().url(), limit: z.number().int().optional() })),
  aiController.imageSearch
);

export default router;
