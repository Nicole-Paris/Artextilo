import { Router } from 'express';
import { requireRole } from '../../middlewares/authMiddleware.js';
import { index } from './reportes.controller.js';

const router = Router();

router.get('/', requireRole('administrador', 'admin'), index);

export default router;
