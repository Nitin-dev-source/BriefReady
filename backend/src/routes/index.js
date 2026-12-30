import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import briefRoutes from './briefRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/briefs', briefRoutes);

export default router;
