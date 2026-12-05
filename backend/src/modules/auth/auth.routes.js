import { Router } from 'express';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import {
  loginRateLimit,
  recoveryAttemptRateLimit,
  recoveryRequestRateLimit,
} from '../../middlewares/rateLimit.js';
import {
  cambiarPassword,
  login,
  logout,
  pedirRecuperacion,
  validarCodigo,
  modificarPerfil,
} from './auth.controller.js';

const router = Router();

router.post('/login', loginRateLimit, login);
router.post('/logout', logout);
router.post('/recuperar-password', recoveryRequestRateLimit, pedirRecuperacion);
router.post('/verificar-codigo', recoveryAttemptRateLimit, validarCodigo);
router.post('/restablecer-password', recoveryAttemptRateLimit, cambiarPassword);
router.put('/perfil', requireAuth, modificarPerfil);

export default router;
