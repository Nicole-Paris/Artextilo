import jwt from 'jsonwebtoken';
import { ApiError } from '../lib/ApiError.js';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, 'utf8') < 32) {
  throw new Error('JWT_SECRET debe estar configurada y tener al menos 32 bytes.');
}

export const AUTH_COOKIE_NAME = 'artextilo_session';

export function authCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api',
    maxAge: 8 * 60 * 60 * 1000,
  };
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api',
  });
}

export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    algorithm: 'HS256',
  });
}

export function requireAuth(req, res, next) {
  const cookieToken = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${AUTH_COOKIE_NAME}=`))
    ?.slice(AUTH_COOKIE_NAME.length + 1);
  const token = cookieToken;

  if (!token) {
    return next(ApiError.unauthorized('Token de autorización no proporcionado o formato inválido'));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    req.user = decoded;
    return next();
  } catch (error) {
    clearAuthCookie(res);
    if (error.name === 'TokenExpiredError') {
      return next(ApiError.unauthorized('La sesión ha expirado. Por favor inicia sesión nuevamente'));
    }
    return next(ApiError.unauthorized('Token de autorización inválido o alterado'));
  }
}

export function requireRole(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((r) => String(r).trim().toLowerCase());
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Usuario no autenticado'));
    }

    const userRole = String(req.user.rol || '').trim().toLowerCase();
    if (!normalizedAllowed.includes(userRole)) {
      return next(
        ApiError.forbidden(
          `Acceso denegado: tu rol (${req.user.rol}) no tiene permisos para esta acción`,
        ),
      );
    }

    return next();
  };
}
