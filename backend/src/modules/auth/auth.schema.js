import { z } from 'zod';

const PASSWORD_POLICY_MSG =
  'La contraseña debe tener como mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 número y 1 símbolo';

const strongPasswordSchema = z
  .string({ error: 'La nueva contraseña es obligatoria' })
  .min(8, PASSWORD_POLICY_MSG)
  .max(100, 'La contraseña no puede exceder 100 caracteres')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/, PASSWORD_POLICY_MSG);

export const loginPayloadSchema = z.object({
  correo: z
    .string({ error: 'El correo es obligatorio' })
    .trim()
    .min(1, 'El correo es obligatorio')
    .email('El correo no es válido')
    .max(100, 'El correo no puede exceder 100 caracteres')
    .transform((value) => value.toLowerCase()),

  contrasena: z
    .string({ error: 'La contraseña es obligatoria' })
    .min(1, 'La contraseña es obligatoria'),
});

export const solicitarRecuperacionSchema = z.object({
  correo: z
    .string({ error: 'El correo electrónico es obligatorio' })
    .trim()
    .min(1, 'El correo electrónico es obligatorio')
    .email('Ingresa un correo electrónico válido')
    .max(100, 'El correo no puede exceder 100 caracteres')
    .transform((value) => value.toLowerCase()),
});

export const verificarCodigoSchema = z.object({
  correo: z
    .string({ error: 'El correo electrónico es obligatorio' })
    .trim()
    .min(1, 'El correo electrónico es obligatorio')
    .email('Ingresa un correo electrónico válido')
    .transform((value) => value.toLowerCase()),

  codigo: z
    .string({ error: 'El código de verificación es obligatorio' })
    .trim()
    .regex(/^\d{6}$/, 'El código debe tener exactamente 6 dígitos numéricos'),
});

export const updatePerfilSchema = z.object({
  id_empleado: z.coerce.number().int().positive(),
  correo: z
    .string({ error: 'El correo electrónico es obligatorio' })
    .trim()
    .min(1, 'El correo electrónico es obligatorio')
    .email('Ingresa un correo electrónico válido')
    .max(100, 'El correo no puede exceder 100 caracteres')
    .transform((value) => value.toLowerCase()),
  contrasena_actual: z.string().optional().nullable(),
  nueva_contrasena: z.string().optional().nullable(),
});

export const restablecerPasswordSchema = z
  .object({
    correo: z
      .string({ error: 'El correo electrónico es obligatorio' })
      .trim()
      .min(1, 'El correo electrónico es obligatorio')
      .email('Ingresa un correo electrónico válido')
      .transform((value) => value.toLowerCase()),

    codigo: z
      .string({ error: 'El código de verificación es obligatorio' })
      .trim()
      .regex(/^\d{6}$/, 'El código debe tener exactamente 6 dígitos numéricos'),

    nueva_contrasena: strongPasswordSchema,

    confirmar_contrasena: z
      .string({ error: 'La confirmación de la contraseña es obligatoria' })
      .min(1, 'Confirma tu nueva contraseña'),
  })
  .refine((data) => data.nueva_contrasena === data.confirmar_contrasena, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmar_contrasena'],
  });
