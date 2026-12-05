import { request } from './client.js';

export const authApi = {
  login(payload) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  logout() {
    return request('/auth/logout', { method: 'POST' });
  },

  solicitarRecuperacion(payload) {
    return request('/auth/recuperar-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  verificarCodigo(payload) {
    return request('/auth/verificar-codigo', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  restablecerPassword(payload) {
    return request('/auth/restablecer-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  actualizarPerfil(payload) {
    return request('/auth/perfil', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
};
