import { Router } from 'express';
import { requireRole } from '../../middlewares/authMiddleware.js';
import {
  destroy,
  index,
  restore,
  show,
  store,
  update,
  updateCredito,
} from './clientes.controller.js';

const router = Router();

// Consultar, registrar, actualizar y dar de baja clientes permitido para todos (empleados, cajeras, supervisores, admin)
router.get('/', index);
router.get('/:id', show);
router.post('/', store);
router.put('/:id', update);
router.delete('/:id', destroy);
router.post('/:id/restore', restore);

// Asignación de crédito exclusiva de administrador
router.patch('/:id/credito', requireRole('administrador'), updateCredito);

export default router;
