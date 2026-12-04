import {
  pagoPayloadSchema,
  pedidoCancelPayloadSchema,
  pedidoCreatePayloadSchema,
  pedidoEstadoPayloadSchema,
  pedidoIdSchema,
} from './pedidos.schema.js';
import {
  addPago,
  cancelPedido,
  changeEstado,
  createPedido,
  updatePedido,
  getPedido,
  getPedidoStats,
  listPedidos,
} from './pedidos.service.js';

export async function index(req, res) {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const estado = typeof req.query.estado === 'string' ? req.query.estado : null;
  const estado_pago =
    typeof req.query.estado_pago === 'string' ? req.query.estado_pago : null;
  const es_venta_directa =
    req.query.es_venta_directa !== undefined && req.query.es_venta_directa !== ''
      ? req.query.es_venta_directa
      : null;

  const data = await listPedidos({
    search,
    estado,
    estado_pago,
    id_sucursal: req.query.id_sucursal || null,
    id_cliente: req.query.id_cliente || null,
    es_venta_directa,
    limit: req.query.limit ? Number(req.query.limit) : 100,
    offset: req.query.offset ? Number(req.query.offset) : 0,
  });

  res.json({ data });
}

export async function show(req, res) {
  const id = pedidoIdSchema.parse(req.params.id);
  const userRole = String(req.user?.rol || '').trim().toLowerCase();
  const data = await getPedido(id, {
    includeDevoluciones: ['administrador', 'admin'].includes(userRole),
  });
  res.json({ data });
}

export async function store(req, res) {
  const payload = pedidoCreatePayloadSchema.parse(req.body);
  const data = await createPedido(payload, req.user?.id_empleado, req.user?.rol);
  res.status(201).json({
    data,
    message: 'Pedido creado correctamente',
  });
}

export async function update(req, res) {
  const id = pedidoIdSchema.parse(req.params.id);
  const payload = pedidoCreatePayloadSchema.parse(req.body);
  const data = await updatePedido(id, payload, req.user?.id_empleado, req.user?.rol);
  res.json({ data, message: 'Pedido actualizado correctamente' });
}

export async function storePago(req, res) {
  const id = pedidoIdSchema.parse(req.params.id);
  const payload = pagoPayloadSchema.parse(req.body);
  const data = await addPago(id, payload, req.user?.id_empleado);
  res.status(201).json({
    data,
    message: 'Pago registrado correctamente',
  });
}

export async function updateEstado(req, res) {
  const id = pedidoIdSchema.parse(req.params.id);
  const payload = pedidoEstadoPayloadSchema.parse(req.body);
  const data = await changeEstado(id, payload, req.user?.id_empleado);
  res.json({
    data,
    message: 'Estado del pedido actualizado correctamente',
  });
}

export async function cancelar(req, res) {
  const id = pedidoIdSchema.parse(req.params.id);
  const payload = pedidoCancelPayloadSchema.parse(req.body);
  const data = await cancelPedido(id, payload, req.user?.id_empleado);
  res.json({
    data,
    message: 'Pedido cancelado correctamente',
  });
}

export async function stats(req, res) {
  const es_venta_directa =
    req.query.es_venta_directa !== undefined && req.query.es_venta_directa !== ''
      ? req.query.es_venta_directa
      : null;
  const data = await getPedidoStats({ es_venta_directa });
  res.json({ data });
}
