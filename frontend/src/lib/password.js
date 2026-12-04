export const PASSWORD_POLICY_MESSAGE =
  'La contraseña debe tener como mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 número y 1 símbolo.';

export function evaluatePasswordRules(password = '') {
  return [
    {
      key: 'length',
      label: 'Mínimo 8 caracteres',
      met: password.length >= 8,
    },
    {
      key: 'uppercase',
      label: 'Al menos 1 mayúscula (A-Z)',
      met: /[A-Z]/.test(password),
    },
    {
      key: 'lowercase',
      label: 'Al menos 1 minúscula (a-z)',
      met: /[a-z]/.test(password),
    },
    {
      key: 'number',
      label: 'Al menos 1 número (0-9)',
      met: /\d/.test(password),
    },
    {
      key: 'symbol',
      label: 'Al menos 1 símbolo (ej. !@#$%&*)',
      met: /[^A-Za-z\d]/.test(password),
    },
  ];
}

export function isValidPassword(password = '') {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z\d]/.test(password)
  );
}
