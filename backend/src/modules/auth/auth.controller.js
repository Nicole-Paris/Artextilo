import {
  loginPayloadSchema,
  restablecerPasswordSchema,
  solicitarRecuperacionSchema,
  verificarCodigoSchema,
  updatePerfilSchema,
} from './auth.schema.js';
import {
  loginEmpleado,
  restablecerPassword,
  solicitarRecuperacion,
  verificarCodigo,
  actualizarPerfil,
} from './auth.service.js';
import {
  authCookieOptions,
  AUTH_COOKIE_NAME,
  clearAuthCookie,
} from '../../middlewares/authMiddleware.js';

export async function login(req, res) {
  const payload = loginPayloadSchema.parse(req.body);
  const empleado = await loginEmpleado(payload);
  const { token, ...datosEmpleado } = empleado;
  res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions());

  res.json({
    success: true,
    data: datosEmpleado,
    message: 'Inicio de sesión exitoso',
  });
}

export async function logout(req, res) {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Sesion cerrada correctamente.' });
}

export async function pedirRecuperacion(req, res) {
  const payload = solicitarRecuperacionSchema.parse(req.body);
  let resultado;
  try {
    resultado = await solicitarRecuperacion(payload);
  } catch (error) {
    if (![403, 404].includes(error.status)) throw error;
    resultado = {
      correo: payload.correo,
      expiraEnMinutos: 10,
      message: 'Si el correo corresponde a una cuenta activa, recibirás instrucciones para recuperar el acceso.',
    };
  }

  res.json({
    success: true,
    data: resultado,
    message: resultado.message,
  });
}

export async function validarCodigo(req, res) {
  const payload = verificarCodigoSchema.parse(req.body);
  let resultado;
  try {
    resultado = await verificarCodigo(payload);
  } catch (error) {
    if (![400, 403, 404].includes(error.status)) throw error;
    return res.status(400).json({
      success: false,
      error: 'Código inválido o expirado.',
      message: 'Código inválido o expirado.',
    });
  }

  res.json({
    success: true,
    data: resultado,
    message: resultado.message,
  });
}

export async function cambiarPassword(req, res) {
  const payload = restablecerPasswordSchema.parse(req.body);
  let resultado;
  try {
    resultado = await restablecerPassword(payload);
  } catch (error) {
    if (![400, 403, 404].includes(error.status)) throw error;
    return res.status(400).json({
      success: false,
      error: 'No fue posible validar el código. Solicita uno nuevo.',
      message: 'No fue posible validar el código. Solicita uno nuevo.',
    });
  }

  res.json({
    success: true,
    data: resultado,
    message: resultado.message,
  });
}

export async function modificarPerfil(req, res) {
  const payload = updatePerfilSchema.parse(req.body);
  const idEmpleadoAuth = req.user?.id_empleado || payload.id_empleado;
  const resultado = await actualizarPerfil({ ...payload, id_empleado: idEmpleadoAuth });

  res.json({
    success: true,
    data: resultado,
    message: 'Perfil actualizado correctamente',
  });
}
