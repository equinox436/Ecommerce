import { z } from 'zod';

export const chatSchema = z.object({
  message: z.string().min(1),
  sessionId: z.string().optional(),
  /** Optional budget in NPR paisa for budget-aware recommendations. */
  budget: z.number().int().positive().optional(),
});

export const contentGenerationSchema = z.object({
  type: z.enum(['description', 'seo_title', 'seo_meta', 'tags']),
  name: z.string().min(1),
  category: z.string().optional(),
  features: z.array(z.string()).optional().default([]),
  keywords: z.array(z.string()).optional().default([]),
  tone: z.string().optional().default('professional'),
});

export const ragSearchSchema = z.object({
  query: z.string().min(1),
  limit: z.number().int().min(1).max(50).optional().default(10),
});

export const imageSearchSchema = z.object({
  imageUrl: z.string().url(),
  limit: z.number().int().optional(),
});
