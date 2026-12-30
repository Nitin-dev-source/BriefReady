import { Router } from 'express';
import { analyzeBrief } from '../controllers/briefController.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// 20 analysis requests per 15-minute window per IP
const analyzeRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
});

router.post('/analyze', analyzeRateLimiter, analyzeBrief);

export default router;
