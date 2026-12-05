import {
  clienteCreditoPayloadSchema,
  clienteIdSchema,
  clientePayloadSchema,
} from './clientes.schema.js';
import {
  createCliente,
  deleteCliente,
  getCliente,
  listClientes,
  restoreCliente,
  setCreditoCliente,
  updateCliente,
} from './clientes.service.js';

export async function index(req, res) {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const solo_frecuentes = req.query.solo_frecuentes === 'true';
  const clientes = await listClientes({ search, solo_frecuentes });
  res.json({ data: clientes });
}

export async function show(req, res) {
  const id = clienteIdSchema.parse(req.params.id);
  const cliente = await getCliente(id);
  res.json({ data: cliente });
}

export async function store(req, res) {
  const payload = clientePayloadSchema.parse(req.body);
  if (!isAdmin(req.user?.rol)) {
    delete payload.tiene_credito;
    delete payload.limite_credito;
  }
  const cliente = await createCliente(payload, req.user?.id_empleado);
  res.status(201).json({ data: cliente, message: 'Cliente registrado correctamente' });
}

export async function update(req, res) {
  const id = clienteIdSchema.parse(req.params.id);
  const payload = clientePayloadSchema.parse(req.body);
  if (!isAdmin(req.user?.rol)) {
    delete payload.tiene_credito;
    delete payload.limite_credito;
  }
  const cliente = await updateCliente(id, payload, req.user?.id_empleado);
  res.json({ data: cliente, message: 'Cliente actualizado correctamente' });
}

function isAdmin(role) {
  return ['administrador', 'admin'].includes(String(role || '').trim().toLowerCase());
}

export async function updateCredito(req, res) {
  const id = clienteIdSchema.parse(req.params.id);
  const payload = clienteCreditoPayloadSchema.parse(req.body);
  const cliente = await setCreditoCliente(id, payload, req.user?.id_empleado);
  const message = payload.tiene_credito
    ? 'Crédito asignado correctamente'
    : 'Crédito retirado correctamente';
  res.json({ data: cliente, message });
}

export async function destroy(req, res) {
  const id = clienteIdSchema.parse(req.params.id);
  const cliente = await deleteCliente(id, req.user?.id_empleado);
  res.json({ data: cliente, message: 'Cliente eliminado correctamente' });
}

export async function restore(req, res) {
  const id = clienteIdSchema.parse(req.params.id);
  const cliente = await restoreCliente(id, req.user?.id_empleado);
  res.json({ data: cliente, message: 'Cliente reactivado correctamente' });
}
