import { Router } from 'express';
import { requireRole } from '../../middlewares/authMiddleware.js';
import { index, show, showPedido, store } from './devoluciones.controller.js';

const router = Router();

// Solo el administrador puede consultar y registrar devoluciones
router.use(requireRole('administrador', 'admin'));

router.get('/', index);
router.get('/pedido/:idPedido', showPedido);
router.get('/:id', show);
router.post('/', store);

export default router;
