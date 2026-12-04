import { Router } from 'express';
import {
  cancelar,
  index,
  show,
  stats,
  store,
  storePago,
  update,
  updateEstado,
} from './pedidos.controller.js';

const router = Router();

router.get('/', index);
router.get('/stats', stats);
router.post('/', store);
router.get('/:id', show);
router.put('/:id', update);
router.post('/:id/pagos', storePago);
router.patch('/:id/estado', updateEstado);
router.post('/:id/cancelar', cancelar);

export default router;
