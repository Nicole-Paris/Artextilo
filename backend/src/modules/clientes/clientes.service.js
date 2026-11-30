import { pool } from '../../config/db.js';
import { ApiError } from '../../lib/ApiError.js';

const BASE_SELECT = `
  SELECT id_cliente, nombre, apellido_paterno, apellido_materno,
         telefono, correo, direccion, ciudad, estado_republica, codigo_postal,
         es_frecuente, tiene_credito, limite_credito, created_at, updated_at
  FROM cliente
`;

function normalizeCliente(row) {
  return {
    ...row,
    tiene_credito: Boolean(row.tiene_credito),
    es_frecuente: Boolean(row.es_frecuente),
  };
}

async function ensureTelefonoAvailable(telefono, excludeId = null) {
  const params = [telefono];
  let sql = `
    SELECT id_cliente
    FROM cliente
    WHERE telefono = ? AND deleted_at IS NULL`;

  if (excludeId !== null) {
    sql += ' AND id_cliente <> ?';
    params.push(excludeId);
  }

  sql += ' LIMIT 1';
  const [existing] = await pool.execute(sql, params);

  if (existing.length > 0) {
    throw ApiError.conflict('Error al intentar registrar un cliente duplicado');
  }
}

export async function listClientes({ search = '', solo_frecuentes = false } = {}) {
  const params = [];
  let sql = `${BASE_SELECT} WHERE deleted_at IS NULL`;

  if (solo_frecuentes) {
    sql += ' AND es_frecuente = 1';
  }

  if (search) {
    sql += ` AND (
      CONCAT_WS(' ', nombre, apellido_paterno, apellido_materno) LIKE ?
      OR telefono LIKE ?
    )`;
    params.push(`%${search}%`, `%${search}%`);
  }

  sql += ' ORDER BY nombre ASC, apellido_paterno ASC';
  const [rows] = await pool.execute(sql, params);
  return rows.map(normalizeCliente);
}

export async function getCliente(id) {
  const [rows] = await pool.execute(
    `${BASE_SELECT} WHERE deleted_at IS NULL AND id_cliente = ? LIMIT 1`,
    [id],
  );

  if (rows.length === 0) {
    throw ApiError.notFound('Cliente no encontrado');
  }

  return normalizeCliente(rows[0]);
}

export async function createCliente(payload, userId = null) {
  const {
    nombre,
    apellido_paterno,
    apellido_materno,
    telefono,
    correo,
    direccion,
    ciudad,
    estado_republica,
    codigo_postal,
    es_frecuente = true,
    tiene_credito = false,
    limite_credito = 0,
    reactivar = false,
  } = payload;

  const [existing] = await pool.execute(
    `SELECT id_cliente, es_frecuente FROM cliente WHERE telefono = ? AND deleted_at IS NULL LIMIT 1`,
    [telefono],
  );

  if (existing.length > 0) {
    const existingClient = existing[0];
    if (es_frecuente && !existingClient.es_frecuente) {
      await pool.execute(
        `UPDATE cliente SET es_frecuente = 1, updated_by = ? WHERE id_cliente = ?`,
        [userId || null, existingClient.id_cliente],
      );
    }
    return getCliente(existingClient.id_cliente);
  }

  const [deletedExisting] = await pool.execute(
    `SELECT id_cliente, nombre, apellido_paterno, apellido_materno, telefono, es_frecuente
     FROM cliente
     WHERE telefono = ? AND deleted_at IS NOT NULL
     ORDER BY id_cliente DESC
     LIMIT 1`,
    [telefono],
  );

  if (deletedExisting.length > 0) {
    const deletedClient = deletedExisting[0];
    if (reactivar) {
      await pool.execute(
        `UPDATE cliente
         SET deleted_at = NULL,
             deleted_by = NULL,
             nombre = ?,
             apellido_paterno = ?,
             apellido_materno = COALESCE(?, ''),
             correo = ?,
             direccion = ?,
             ciudad = ?,
             estado_republica = ?,
             codigo_postal = ?,
             es_frecuente = 1,
             updated_by = ?
         WHERE id_cliente = ?`,
        [
          nombre,
          apellido_paterno,
          apellido_materno ?? '',
          correo ?? null,
          direccion ?? null,
          ciudad ?? null,
          estado_republica ?? null,
          codigo_postal ?? null,
          userId || null,
          deletedClient.id_cliente,
        ],
      );
      return getCliente(deletedClient.id_cliente);
    }

    const nombreCompleto = [deletedClient.nombre, deletedClient.apellido_paterno, deletedClient.apellido_materno]
      .filter(Boolean)
      .join(' ');
    const err = ApiError.conflict('Existe un cliente registrado con este teléfono que fue dado de baja anteriormente.', {
      cliente_eliminado: {
        id_cliente: deletedClient.id_cliente,
        nombre: nombreCompleto,
        telefono: deletedClient.telefono,
      },
    });
    err.cliente_eliminado = {
      id_cliente: deletedClient.id_cliente,
      nombre: nombreCompleto,
      telefono: deletedClient.telefono,
    };
    throw err;
  }

  const [result] = await pool.execute(
    `INSERT INTO cliente (
       nombre, apellido_paterno, apellido_materno, telefono, correo, direccion,
       ciudad, estado_republica, codigo_postal, es_frecuente, tiene_credito, limite_credito, created_by
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      nombre,
      apellido_paterno,
      apellido_materno ?? '',
      telefono,
      correo ?? null,
      direccion ?? null,
      ciudad ?? null,
      estado_republica ?? null,
      codigo_postal ?? null,
      es_frecuente ? 1 : 0,
      tiene_credito ? 1 : 0,
      tiene_credito ? limite_credito : 0,
      userId || null,
    ],
  );

  return getCliente(result.insertId);
}

export async function updateCliente(id, payload, userId = null) {
  const current = await getCliente(id);
  const {
    nombre,
    apellido_paterno,
    apellido_materno,
    telefono,
    correo,
    direccion,
    ciudad,
    estado_republica,
    codigo_postal,
    es_frecuente,
    tiene_credito,
    limite_credito,
  } = payload;

  await ensureTelefonoAvailable(telefono, id);
  const params = [
    nombre,
    apellido_paterno,
    apellido_materno,
    telefono,
    correo,
    direccion,
    ciudad,
    estado_republica,
    codigo_postal,
  ];
  let creditUpdate = '';
  if (tiene_credito !== undefined || limite_credito !== undefined) {
    const tieneCreditoFinal = tiene_credito ?? Boolean(current.tiene_credito);
    const limiteCreditoFinal = tieneCreditoFinal
      ? limite_credito ?? Number(current.limite_credito)
      : 0;

    if (
      tieneCreditoFinal &&
      (!Number.isFinite(limiteCreditoFinal) ||
        limiteCreditoFinal <= 0 ||
        limiteCreditoFinal > 99999999)
    ) {
      throw ApiError.badRequest(
        'El límite de crédito debe ser mayor a 0',
        [{ field: 'limite_credito', message: 'El límite de crédito debe ser mayor a 0' }],
      );
    }

    creditUpdate = ', tiene_credito = ?, limite_credito = ?';
    params.push(tieneCreditoFinal ? 1 : 0, tieneCreditoFinal ? limiteCreditoFinal : 0);
  }

  let frecuenteUpdate = '';
  if (es_frecuente !== undefined) {
    frecuenteUpdate = ', es_frecuente = ?';
    params.push(es_frecuente ? 1 : 0);
  }

  params.push(userId || null);
  params.push(id);

  await pool.execute(
    `UPDATE cliente
     SET nombre = ?, apellido_paterno = ?, apellido_materno = COALESCE(?, ''), telefono = ?,
         correo = ?, direccion = ?, ciudad = ?, estado_republica = ?, codigo_postal = ?${creditUpdate}${frecuenteUpdate}, updated_by = ?
     WHERE id_cliente = ? AND deleted_at IS NULL`,
    params,
  );

  return getCliente(id);
}

export async function setCreditoCliente(id, { tiene_credito, limite_credito }, userId = null) {
  await getCliente(id);
  await pool.execute(
    `UPDATE cliente
     SET tiene_credito = ?, limite_credito = ?, updated_by = ?
     WHERE id_cliente = ? AND deleted_at IS NULL`,
    [tiene_credito ? 1 : 0, tiene_credito ? limite_credito : 0, userId || null, id],
  );

  return getCliente(id);
}

export async function deleteCliente(id, userId = null) {
  await getCliente(id);
  await pool.execute(
    'UPDATE cliente SET deleted_at = NOW(), deleted_by = ? WHERE id_cliente = ? AND deleted_at IS NULL',
    [userId || null, id],
  );

  return { id_cliente: id };
}

export async function restoreCliente(id, userId = null) {
  const [rows] = await pool.execute(
    'SELECT id_cliente FROM cliente WHERE id_cliente = ? AND deleted_at IS NOT NULL LIMIT 1',
    [id],
  );
  if (rows.length === 0) {
    throw ApiError.notFound('Cliente no encontrado o no ha sido dado de baja');
  }

  await pool.execute(
    'UPDATE cliente SET deleted_at = NULL, deleted_by = NULL, es_frecuente = 1, updated_by = ? WHERE id_cliente = ?',
    [userId || null, id],
  );

  return getCliente(id);
}
